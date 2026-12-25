<?php

namespace App\Http\Controllers\Api\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Models\User;
use App\Services\CartService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function __construct(private readonly CartService $cartService) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $data = $request->validated();
        $email = Str::lower($data['email']);

        if (User::query()->where('email', $email)->exists()) {
            throw ValidationException::withMessages(['email' => 'The email has already been taken.']);
        }

        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $email,
            'password' => $data['password'],
            'is_admin' => false,
            'addresses' => [],
        ]);

        $token = $user->createToken('api')->plainTextToken;
        $this->mergeGuestCart($request, $user);

        return response()->json(['data' => ['user' => $this->userPayload($user), 'token' => $token]], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();
        $email = Str::lower($data['email']);
        $user = User::query()->where('email', $email)->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['email' => 'The provided credentials are incorrect.']);
        }

        $token = $user->createToken('api')->plainTextToken;
        $this->mergeGuestCart($request, $user);

        return response()->json(['data' => ['user' => $this->userPayload($user), 'token' => $token]]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        if ($user instanceof User) {
            $user->currentAccessToken()->delete();
        }

        return response()->json(['data' => ['ok' => true]]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }

        return response()->json(['data' => $this->userPayload($user)]);
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $email = Str::lower($request->validated('email'));
        $user = User::query()->where('email', $email)->first();

        // Always return ok to avoid account enumeration.
        if ($user) {
            $plain = Str::random(64);
            DB::connection('mongodb')->table('password_reset_tokens')->where('email', $email)->delete();
            DB::connection('mongodb')->table('password_reset_tokens')->insert([
                'email' => $email,
                'token' => Hash::make($plain),
                'created_at' => now(),
            ]);
            // In test mode we return token in response only when explicitly enabled for tests.
            // Normal flow would email this token.
            $payload = ['ok' => true];
            if (app()->environment('testing')) {
                $payload['reset_token'] = $plain;
            }

            return response()->json(['data' => $payload]);
        }

        return response()->json(['data' => ['ok' => true]]);
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $data = $request->validated();
        $email = Str::lower($data['email']);
        $record = DB::connection('mongodb')->table('password_reset_tokens')->where('email', $email)->first();

        if (! $record || ! Hash::check($data['token'], $record['token'] ?? '')) {
            throw ValidationException::withMessages(['token' => 'This password reset token is invalid.']);
        }

        $user = User::query()->where('email', $email)->first();
        if (! $user) {
            throw ValidationException::withMessages(['email' => 'User not found.']);
        }

        $user->password = $data['password'];
        $user->save();
        DB::connection('mongodb')->table('password_reset_tokens')->where('email', $email)->delete();

        return response()->json(['data' => ['ok' => true]]);
    }

    private function mergeGuestCart(Request $request, User $user): void
    {
        $token = $request->header('X-Cart-Token');
        if (! is_string($token) || trim($token) === '') {
            return;
        }
        $guestCart = $this->cartService->getExisting($this->cartService->resolveGuestToken($token));
        if ($guestCart && count($guestCart->items ?? []) > 0) {
            $this->cartService->mergeGuestIntoUser($guestCart, $user);
        }
    }

    private function userPayload(User $user): array
    {
        return [
            'id' => (string) $user->_id,
            'name' => $user->name,
            'email' => $user->email,
            'is_admin' => (bool) $user->is_admin,
            'addresses' => $user->addresses ?? [],
        ];
    }
}
