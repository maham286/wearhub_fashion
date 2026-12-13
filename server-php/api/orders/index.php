<?php
require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed"]);
    exit;
}

requireAuth($pdo, true); // Sirf admin (@admin.com)

$stmt = $pdo->query("SELECT * FROM orders ORDER BY id DESC");
$orders = $stmt->fetchAll();

$itemsStmt = $pdo->prepare("
    SELECT id, product_id, variant_id, product_name, size, color, qty, unit_price
    FROM order_items
    WHERE order_id = ?
");

foreach ($orders as &$order) {
    $order["id"] = (int)$order["id"];
    $order["subtotal"] = (float)$order["subtotal"];
    $order["shipping_fee"] = (float)$order["shipping_fee"];
    $order["total_amount"] = (float)$order["total_amount"];

    $itemsStmt->execute([$order["id"]]);
    $order["items"] = $itemsStmt->fetchAll();
}

echo json_encode($orders);