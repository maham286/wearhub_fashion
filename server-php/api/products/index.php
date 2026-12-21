<?php
// api/products/index.php
require_once __DIR__ . "/../../config/db.php";
require_once __DIR__ . "/../../middleware/auth.php";

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $category = $_GET["category"] ?? "All";
    $search = trim($_GET["search"] ?? "");

    $sql = "SELECT * FROM products WHERE 1=1";
    $params = [];

    if ($category && $category !== "All") {
        $sql .= " AND category = ?";
        $params[] = $category;
    }
    if ($search !== "") {
        $sql .= " AND name LIKE ?";
        $params[] = "%" . $search . "%";
    }
    $sql .= " ORDER BY id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    foreach ($rows as &$r) {
        $r["id"] = (int)$r["id"];
        $r["price"] = (float)$r["price"];
        $r["stock"] = (int)$r["stock"];
        $r["sizes"] = json_decode($r["sizes"] ?? "[]", true) ?: [];
    }

    echo json_encode($rows);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    requireAuth($pdo, true);
    $data = getJsonInput();

    $name = trim($data["name"] ?? "");
    if (!$name) {
        http_response_code(400);
        echo json_encode(["message" => "Product name is required"]);
        exit;
    }

    $sizes = is_array($data["sizes"] ?? null) ? $data["sizes"] : ["S", "M", "L", "XL"];
    $stmt = $pdo->prepare(
        "INSERT INTO products (name, description, category, price, stock, sizes, image) VALUES (?, ?, ?, ?, ?, ?, ?)"
    );
    $stmt->execute([
        $name,
        $data["description"] ?? "",
        $data["category"] ?? "Men",
        (float)($data["price"] ?? 0),
        (int)($data["stock"] ?? 0),
        json_encode($sizes),
        $data["image"] ?? "",
    ]);

    http_response_code(201);
    echo json_encode(["id" => (int)$pdo->lastInsertId(), "message" => "Product created"]);
    exit;
}

http_response_code(405);
echo json_encode(["message" => "Method not allowed"]);