<?php

use App\Http\Middleware\KepalaKeamanan;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: fn () => Route::group([], base_path('routes/publik.php')),
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->append(KepalaKeamanan::class);
        $middleware->redirectGuestsTo('/kelola/masuk');
        $middleware->redirectUsersTo('/kelola');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
