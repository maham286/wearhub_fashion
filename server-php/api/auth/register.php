<?php
// api/auth/register.php
require_once __DIR__ . "/../../config/db.php";

$data = getJsonInput();
$name = trim($data["name"] ?? "");
$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

if (!$name || !$email || !$password) {
    http_response_code(400);
    echo json_encode(["message" => "Name, email and password are required"]);
    exit;
}

$check = $pdo->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
$check->execute([$email]);
if ($check->fetch()) {
    http_response_code(400);
    echo json_encode(["message" => "Email already registered"]);
    exit;
}

$hash = password_hash($password, PASSWORD_BCRYPT);
$token = bin2hex(random_bytes(32));

// Role hamesha 'customer' rakhein
$stmt = $pdo->prepare("INSERT INTO users (name, email, password, role, api_token) VALUES (?, ?, ?, 'customer', ?)");
$stmt->execute([$name, $email, $hash, $token]);

http_response_code(201);
echo json_encode([
    "token" => $token,
    "user" => [
        "id" => (int)$pdo->lastInsertId(),
        "name" => $name,
        "email" => $email,
        "role" => "customer",
    ],
]);