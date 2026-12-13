<?php
function requireAuth(PDO $pdo, bool $adminOnly = false): array {
    $headers = function_exists("getallheaders") ? getallheaders() : [];
    $authHeader = $headers["Authorization"] ?? $headers["authorization"] ?? ($_SERVER["HTTP_AUTHORIZATION"] ?? "");

    if (!preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
        http_response_code(401);
        echo json_encode(["message" => "Unauthorized: token missing"]);
        exit;
    }

    $token = $matches[1];
    $stmt = $pdo->prepare("SELECT id, name, email, role FROM users WHERE api_token = ? LIMIT 1");
    $stmt->execute([$token]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(401);
        echo json_encode(["message" => "Invalid or expired token"]);
        exit;
    }

    if ($adminOnly && $user["role"] !== "admin") {
        http_response_code(403);
        echo json_encode(["message" => "Admin access required"]);
        exit;
    }

    return $user;
}