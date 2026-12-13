<?php
// api/auth/login.php
require_once __DIR__ . "/../../config/db.php";

$data = getJsonInput();
$email = strtolower(trim($data["email"] ?? ""));
$password = $data["password"] ?? "";

$stmt = $pdo->prepare("SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user["password"])) {
    http_response_code(401);
    echo json_encode(["message" => "Invalid email or password"]);
    exit;
}

$token = bin2hex(random_bytes(32));
$upd = $pdo->prepare("UPDATE users SET api_token = ? WHERE id = ?");
$upd->execute([$token, $user["id"]]);

echo json_encode([
    "token" => $token,
    "user" => [
        "id" => (int)$user["id"],
        "name" => $user["name"],
        "email" => $user["email"],
        "role" => $user["role"],
    ],
]);