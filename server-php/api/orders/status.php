<?php
// api/orders/status.php (usage: ?id=1)
require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../middleware/auth.php";

if (!in_array($_SERVER["REQUEST_METHOD"], ["PATCH", "PUT"], true)) {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed"]);
    exit;
}

requireAuth($pdo, true);
$id = (int)($_GET["id"] ?? 0);
$data = getJsonInput();
$status = $data["status"] ?? "";
$allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

if ($id <= 0 || !in_array($status, $allowed, true)) {
    http_response_code(400);
    echo json_encode(["message" => "Invalid order id or status"]);
    exit;
}

$stmt = $pdo->prepare("UPDATE orders SET status = ? WHERE id = ?");
$stmt->execute([$status, $id]);

echo json_encode(["message" => "Order status updated", "status" => $status]);