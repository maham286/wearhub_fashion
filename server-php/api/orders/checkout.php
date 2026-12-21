<?php
require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["message" => "Method not allowed"]);
    exit;
}

$user = requireAuth($pdo, false);
$data = getJsonInput();

$customerName = trim($data["customer_name"] ?? $user["name"]);
$phone = trim($data["phone"] ?? "");
$shippingAddress = trim($data["shipping_address"] ?? "");
$paymentMethod = trim($data["payment_method"] ?? "COD");
$shippingFee = (float)($data["shipping_fee"] ?? 250);

if (!$customerName || !$phone || !$shippingAddress) {
    http_response_code(400);
    echo json_encode(["message" => "Customer name, phone and shipping address are required"]);
    exit;
}

// Cart items database se uthayein (ya fallback mein request body se)
$cartStmt = $pdo->prepare("
    SELECT c.id AS cart_id, c.product_id, c.variant_id, c.qty,
           p.name AS product_name, p.price,
           v.size, v.color, v.stock
    FROM cart_items c
    JOIN products p ON p.id = c.product_id
    JOIN product_variants v ON v.id = c.variant_id
    WHERE c.user_id = ?
");
$cartStmt->execute([$user["id"]]);
$items = $cartStmt->fetchAll();

if (count($items) === 0) {
    http_response_code(400);
    echo json_encode(["message" => "Your cart is empty"]);
    exit;
}

$pdo->beginTransaction();
try {
    $subtotal = 0.0;

    foreach ($items as $item) {
        $qty = (int)$item["qty"];
        // Row lock taake do log ek sath last stock na le sakein
        $lockStmt = $pdo->prepare("SELECT stock FROM product_variants WHERE id = ? FOR UPDATE");
        $lockStmt->execute([(int)$item["variant_id"]]);
        $currentStock = (int)$lockStmt->fetchColumn();

        if ($currentStock < $qty) {
            throw new Exception("Insufficient stock for {$item['product_name']} ({$item['size']})");
        }

        $updStock = $pdo->prepare("UPDATE product_variants SET stock = stock - ? WHERE id = ?");
        $updStock->execute([$qty, (int)$item["variant_id"]]);

        $subtotal += (float)$item["price"] * $qty;
    }

    $totalAmount = $subtotal + $shippingFee;
    $orderNumber = "WH-" . date("Ymd") . "-" . random_int(1000, 9999);

    $orderStmt = $pdo->prepare("
        INSERT INTO orders
          (order_number, user_id, customer_name, phone, shipping_address, subtotal, shipping_fee, total_amount, payment_method, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
    ");
    $orderStmt->execute([
        $orderNumber,
        (int)$user["id"],
        $customerName,
        $phone,
        $shippingAddress,
        $subtotal,
        $shippingFee,
        $totalAmount,
        $paymentMethod,
    ]);

    $orderId = (int)$pdo->lastInsertId();

    $itemStmt = $pdo->prepare("
        INSERT INTO order_items
          (order_id, product_id, variant_id, product_name, size, color, qty, unit_price)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");

    foreach ($items as $item) {
        $itemStmt->execute([
            $orderId,
            (int)$item["product_id"],
            (int)$item["variant_id"],
            $item["product_name"],
            $item["size"],
            $item["color"],
            (int)$item["qty"],
            (float)$item["price"],
        ]);
    }

    // Customer ka cart clear karein
    $clearStmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ?");
    $clearStmt->execute([(int)$user["id"]]);

    $pdo->commit();

    http_response_code(201);
    echo json_encode([
        "message" => "Order placed successfully",
        "order_id" => $orderId,
        "order_number" => $orderNumber,
        "total_amount" => $totalAmount,
        "status" => "Pending",
    ]);
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(400);
    echo json_encode(["message" => $e->getMessage()]);
}