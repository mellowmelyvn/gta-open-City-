extends Node3D

# Creates a lightweight starter city from primitive meshes so the project runs
# without downloading external assets. Replace these with detailed models later.
func _ready() -> void:
	var building_materials: Array[StandardMaterial3D] = []
	for color in [Color("#a9a39a"), Color("#c2b8a6"), Color("#7f9299"), Color("#b08d72"), Color("#8b9690")]:
		var material := StandardMaterial3D.new()
		material.albedo_color = color
		building_materials.append(material)

	var ground_material := StandardMaterial3D.new()
	ground_material.albedo_color = Color("#65765a")
	var ground_mesh := MeshInstance3D.new()
	var ground := PlaneMesh.new()
	ground.size = Vector2(180, 180)
	ground_mesh.mesh = ground
	ground_mesh.material_override = ground_material
	add_child(ground_mesh)

	# Two crossing asphalt roads with simple pale lane markings.
	_add_road(Vector3(0, 0.015, 0), Vector2(180, 12))
	_add_road(Vector3(0, 0.02, 0), Vector2(12, 180))
	for i in range(-8, 9):
		_add_box(Vector3(0, 0.035, i * 10), Vector3(0.18, 0.025, 3.2), Color("#e7d9a3"))
		_add_box(Vector3(i * 10, 0.04, 0), Vector3(3.2, 0.025, 0.18), Color("#e7d9a3"))

	# Building blocks on both sides of the main roads.
	for x in range(-3, 4):
		for z in range(-3, 4):
			if abs(x) <= 1 and abs(z) <= 1:
				continue
			var height := 5.0 + float(((x * 7 + z * 11) % 5 + 5) % 5) * 2.2
			var width := 5.0 + float((abs(x + z) % 3)) * 1.2
			var depth := 5.0 + float((abs(x * 2 - z) % 3)) * 1.1
			var pos := Vector3(x * 19.0, height * 0.5, z * 19.0)
			_add_building(pos, Vector3(width, height, depth), building_materials[(abs(x * 3 + z)) % building_materials.size()])

func _add_road(pos: Vector3, dimensions: Vector2) -> void:
	_add_box(pos, Vector3(dimensions.x, 0.08, dimensions.y), Color("#34383b"))

func _add_building(pos: Vector3, dimensions: Vector3, material: StandardMaterial3D) -> void:
	var body := StaticBody3D.new()
	body.position = pos
	var mesh_instance := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = dimensions
	mesh_instance.mesh = mesh
	mesh_instance.material_override = material
	body.add_child(mesh_instance)
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = dimensions
	collision.shape = shape
	body.add_child(collision)
	add_child(body)

func _add_box(pos: Vector3, dimensions: Vector3, color: Color) -> void:
	var mesh_instance := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = dimensions
	mesh_instance.mesh = mesh
	var material := StandardMaterial3D.new()
	material.albedo_color = color
	mesh_instance.material_override = material
	mesh_instance.position = pos
	add_child(mesh_instance)
