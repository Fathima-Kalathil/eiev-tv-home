<?php
// Keeps Laravel from stripping the /api prefix on Vercel
$_SERVER['SCRIPT_NAME'] = '/index.php';
require __DIR__ . '/../public/index.php';
