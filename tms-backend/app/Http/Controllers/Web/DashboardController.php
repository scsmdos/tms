<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $employees = User::where('role', 'employee')
            ->with(['locations' => function($query) {
                $query->latest('timestamp')->take(1);
            }])
            ->get();
            
        return view('dashboard', compact('employees'));
    }
}
