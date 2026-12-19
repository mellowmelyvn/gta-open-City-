extends CanvasLayer

# Large touch buttons send the same actions used by keyboard movement.
func _ready() -> void:
	var panel := Control.new()
	panel.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	panel.mouse_filter = Control.MOUSE_FILTER_PASS
	add_child(panel)
	_add_hold_button(panel, "▲", "ui_up", Vector2(104, -164), Vector2(72, 72), Vector2(0, 1))
	_add_hold_button(panel, "▼", "ui_down", Vector2(104, -76), Vector2(72, 72), Vector2(0, 1))
	_add_hold_button(panel, "◀", "ui_left", Vector2(16, -76), Vector2(72, 72), Vector2(0, 1))
	_add_hold_button(panel, "▶", "ui_right", Vector2(192, -76), Vector2(72, 72), Vector2(0, 1))
	_add_hold_button(panel, "JUMP", "ui_accept", Vector2(-112, -100), Vector2(96, 76), Vector2(1, 1))

func _add_hold_button(parent: Control, caption: String, action: String, offset: Vector2, size: Vector2, anchor: Vector2) -> void:
	var button := Button.new()
	button.text = caption
	button.position = Vector2(0, 0)
	button.size = size
	button.anchor_left = anchor.x
	button.anchor_right = anchor.x
	button.anchor_top = anchor.y
	button.anchor_bottom = anchor.y
	button.offset_left = offset.x
	button.offset_right = offset.x + size.x
	button.offset_top = offset.y
	button.offset_bottom = offset.y + size.y
	button.add_theme_font_size_override("font_size", 22)
	var normal := StyleBoxFlat.new()
	normal.bg_color = Color(0.08, 0.12, 0.16, 0.72)
	normal.set_corner_radius_all(18)
	normal.set_border_width_all(2)
	normal.border_color = Color(0.75, 0.85, 0.9, 0.8)
	button.add_theme_stylebox_override("normal", normal)
	button.add_theme_stylebox_override("pressed", normal)
	button.button_down.connect(func(): Input.action_press(action))
	button.button_up.connect(func(): Input.action_release(action))
	parent.add_child(button)
