<?php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

$data = fn () => json_decode(file_get_contents(resource_path('data/eiev.json')), true);

Route::get('/home', fn () => response()->json($data()));
foreach (['channels', 'videos', 'news', 'partners'] as $key) {
    Route::get("/$key", fn () => response()->json($data()[$key]));
}
Route::get('/events', function (Request $request) use ($data) {
    $events = collect($data()['events']);
    foreach (['sport', 'status', 'country'] as $f) {
        if ($request->filled($f)) $events = $events->where($f, $request->query($f));
    }
    return $events->values();
});
Route::post('/subscribe', function (Request $request) {
    $v = $request->validate(['email' => 'required|email|max:255']);
    DB::table('subscribers')->insertOrIgnore(['email' => strtolower($v['email']), 'created_at' => now()]);
    return response()->json(['ok' => true], 201);
})->middleware('throttle:10,1');
