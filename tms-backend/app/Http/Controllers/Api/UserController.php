<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'username'    => 'required|string|max:255|unique:users,username',
            'password'    => 'required|string|min:6',
            'role'        => 'nullable|in:admin,employee',
            'center_name' => 'nullable|string|max:255',
            'designation' => 'nullable|string|max:255',
        ]);

        // Auto-generate IDs
        $employeeId = 'EMP' . strtoupper(substr(uniqid(), -6));
        $email      = $request->username . '@tms.local'; // placeholder email

        $user = User::create([
            'name'        => $request->name,
            'username'    => $request->username,
            'email'       => $email,
            'employee_id' => $employeeId,
            'password'    => Hash::make($request->password),
            'role'        => $request->role ?? 'employee',
            'center_name' => $request->center_name,
            'designation' => $request->designation,
        ]);

        return response()->json($user, 201);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        
        $request->validate([
            'name'        => 'required|string|max:255',
            'username'    => 'required|string|max:255|unique:users,username,'.$id,
            'role'        => 'nullable|in:admin,employee',
            'center_name' => 'nullable|string|max:255',
            'designation' => 'nullable|string|max:255',
        ]);

        $user->update([
            'name'        => $request->name,
            'username'    => $request->username,
            'role'        => $request->role ?? 'employee',
            'center_name' => $request->center_name,
            'designation' => $request->designation,
        ]);

        return response()->json($user);
    }

    public function destroy($id)
    {
        $user = User::findOrFail($id);
        $user->delete();
        return response()->json(['status' => 'deleted']);
    }
}
