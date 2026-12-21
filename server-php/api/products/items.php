<?php
// api/products/item.php (usage: ?id=1)
require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../middleware/auth.php";

$id = (int)($_GET["id"] ?? 0);
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["message" => "Valid product id is required"]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $product = $stmt->fetch();
    if (!$product) {
        http_response_code(404);
        echo json_encode(["message" => "Product not found"]);
        exit;
    }
    $product["id"] = (int)$product["id"];
    $product["price"] = (float)$product["price"];
    $product["stock"] = (int)$product["stock"];
    $product["sizes"] = json_decode($product["sizes"] ?? "[]", true) ?: [];
    echo json_encode($product);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "PUT") {
    requireAuth($pdo, true);
    $data = getJsonInput();
    $sizes = is_array($data["sizes"] ?? null) ? $data["sizes"] : ["S", "M", "L", "XL"];

    $stmt = $pdo->prepare(
        "UPDATE products SET name = ?, description = ?, category = ?, price = ?, stock = ?, sizes = ?, image = ? WHERE id = ?"
    );
    $stmt->execute([
        trim($data["name"] ?? ""),
        $data["description"] ?? "",
        $data["category"] ?? "Men",
        (float)($data["price"] ?? 0),
        (int)($data["stock"] ?? 0),
        json_encode($sizes),
        $data["image"] ?? "",
        $id,
    ]);

    echo json_encode(["message" => "Product updated"]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {
    requireAuth($pdo, true);
    $stmt = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(["message" => "Product deleted"]);
    exit;
}

http_response_code(405);
echo json_encode(["message" => "Method not allowed"]);