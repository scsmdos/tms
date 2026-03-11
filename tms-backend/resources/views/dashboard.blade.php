<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 dark:text-gray-200 leading-tight">
            {{ __('Live Tracking Dashboard') }}
        </h2>
    </x-slot>

    <!-- Leaflet CSS & JS for Maps without API Keys -->
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin=""/>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg flex flex-col md:flex-row h-[70vh]">
                
                <!-- Sidebar: Employee List -->
                <div class="w-full md:w-1/3 border-r dark:border-gray-700 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
                    <div class="p-5 font-bold text-lg border-b dark:border-gray-700 text-gray-800 dark:text-gray-200 sticky top-0 bg-white dark:bg-gray-900 z-10">
                        Active Employees
                    </div>
                    <ul class="divide-y divide-gray-200 dark:divide-gray-700">
                        @forelse($employees as $employee)
                            @php
                                $latestLoc = $employee->locations->first();
                                $hasLocation = $latestLoc !== null;
                                $timeAgo = $hasLocation ? \Carbon\Carbon::createFromTimestampMs($latestLoc->timestamp)->diffForHumans() : 'No Sync Data';
                            @endphp
                            <li class="p-5 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors" onclick='focusOnEmployee(@json($hasLocation ? $latestLoc : null))'>
                                <div class="flex justify-between items-start">
                                    <div>
                                        <div class="font-bold text-gray-900 dark:text-gray-100">{{ $employee->name }}</div>
                                        <div class="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1">{{ $employee->employee_id }}</div>
                                    </div>
                                    <div class="text-xs font-semibold px-2.5 py-1 rounded-full {{ $hasLocation ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' }}">
                                        {{ $hasLocation ? 'Online' : 'Offline' }}
                                    </div>
                                </div>
                                <div class="flex items-center mt-3 text-xs text-gray-500 dark:text-gray-400">
                                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                    Updated: {{ $timeAgo }}
                                </div>
                            </li>
                        @empty
                            <div class="p-5 text-gray-500 italic">No employees found in the system.</div>
                        @endforelse
                    </ul>
                </div>

                <!-- Map View -->
                <div class="w-full md:w-2/3 relative h-[400px] md:h-full bg-gray-100 dark:bg-gray-800">
                    <div id="map" class="w-full h-full z-0"></div>
                </div>

            </div>
        </div>
    </div>

    <!-- Map Script Initialization -->
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const employees = @json($employees);
            
            // Initialize map
            const map = L.map('map').setView([20.5937, 78.9629], 5); // Default center India

            // Use CartoDB Positron for a cleaner, modern "premium" look
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; OpenStreetMap &copy; CARTO'
            }).addTo(map);

            const markers = {};

            // Plot markers
            employees.forEach(emp => {
                if(emp.locations && emp.locations.length > 0) {
                    const loc = emp.locations[0];
                    const popupContent = `
                        <div class="font-sans">
                            <strong class="text-lg">${emp.name}</strong><br>
                            <span class="text-gray-600">ID: ${emp.employee_id}</span><br>
                            <span class="text-gray-600">Speed: ${loc.speed !== null ? parseFloat(loc.speed).toFixed(1) : 0} km/h</span>
                        </div>
                    `;
                    const marker = L.marker([loc.latitude, loc.longitude])
                        .addTo(map)
                        .bindPopup(popupContent);
                    markers[emp.id] = marker;
                }
            });

            // Adjust bounds to fit all markers
            const markerGroup = new L.featureGroup(Object.values(markers));
            if(Object.keys(markers).length > 0) {
                map.fitBounds(markerGroup.getBounds(), { padding: [50, 50] });
            }

            // Expose focus function to global scope for the onClick event
            window.focusOnEmployee = function(loc) {
                console.log("Focusing on:", loc);
                if(loc && loc.latitude && loc.longitude) {
                    map.flyTo([loc.latitude, loc.longitude], 15, {
                        animate: true,
                        duration: 1.5
                    });
                } else {
                    alert('No location data available yet for this employee.');
                }
            };
        });
    </script>

    <style>
        /* Map Adjustments */
        .leaflet-container {
            font-family: 'Inter', sans-serif !important;
        }
    </style>
</x-app-layout>
