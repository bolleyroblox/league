-- LEAGUE PHOTOS (2026-12-27, the user: "is it possible for us to do the hands behind the pose one? like all the time"). The site runs
-- this in the empty place "Bolley Photo Booth" when a listed player has no photo yet, or their team, number or avatar changed
-- (src/photos.js; Open Cloud "Luau Execution": a server starts, runs this, stops). It dresses the posed body (BODY, made once by
-- body.lua) as the player, uploads that as a model to the group, and Roblox's own picture of the model is the photo.
-- (2026-12-27, the user: "display the actual jersey for teams ... only needing to put the IDS in") a team with a kit in the sheet wears that kit's
-- own pictures, with the number printed on as in the game (Character.KitPrint: the same font picture, the same places); without one it's painted
-- from the team's colour.
-- In front of it the site puts: local JOBS, PREVIEW = { { id, n, captain, color, kit = { torso, right arm, left arm, right leg, left leg }?, ink? }, ... }, nil. Gives back { { id, asset, note? } or { id, error }, ... }
-- (all four belong to the group: Roblox's server can't open a picture of somebody's own account)
local BODY, DIGITS, LOGO, CLOTH = 81721454383976, 117562754256091, 104499775328712, 76237784980437
local GROUP = 35717778
local Players, AssetService, InsertService = game:GetService("Players"), game:GetService("AssetService"), game:GetService("InsertService")
local OVER, BLEND = Enum.ImageCombineType.Overwrite, Enum.ImageCombineType.AlphaBlend

-- the game's own rules (Character.Accessories): these stay off, and layered clothing (it would cover the jersey). Since 2027-01-01 nothing on the
-- back either (the user: "can we disable the back and front accessories like he has a large hammer behind his back")
local OFF = { BodyBackAttachment = true, BodyFrontAttachment = true, LeftCollarAttachment = true, NeckAttachment = true, RightCollarAttachment = true, WaistCenterAttachment = true, WaistBackAttachment = true, WaistFrontAttachment = true }
-- accessories on Bolley's body: 1.3 times the size on the head, elsewhere only stretched upward (measured on 39 of them)
local HEAD, REST = Vector3.one * 1.3, Vector3.new(1, 1.95, 1)

-- the game's own letters (Character.KitPrint FONT): white digits { left, top, width, height }, and where the chest number goes
local FONT, CELLS = 134329863123369, { [0] = { 16, 12, 94, 240 }, { 134, 12, 67, 240 }, { 225, 12, 93, 240 }, { 342, 12, 92, 240 }, { 458, 12, 93, 240 }, { 575, 12, 94, 240 }, { 693, 12, 94, 240 }, { 16, 264, 91, 240 }, { 131, 264, 93, 240 }, { 248, 264, 94, 240 } }
local CHEST = { Middle = 120.5, Top = 408, Height = 84, Gap = 6, Most = 150 }

local template = InsertService:LoadAsset(BODY):FindFirstChild("LeagueBody", true)
local logo = AssetService:CreateEditableImageAsync(Content.fromAssetId(LOGO))
local digits = AssetService:CreateEditableImageAsync(Content.fromAssetId(DIGITS))
local cloth = AssetService:CreateEditableImageAsync(Content.fromAssetId(CLOTH))
local CELL = digits.Size.X / 5

local function mix(a, b, t) return a:Lerp(b, t) end
local WHITE, BLACK = Color3.new(1, 1, 1), Color3.new(0, 0, 0)

-- a team's kit from its one colour: the contour cloth in it, a light hem and collar, dark shorts, words that can be read on it
local kits = {}
local function kitOf(hex)
	if kits[hex] then return kits[hex] end
	local color = Color3.fromHex(hex)
	local light = 0.3 * color.R + 0.59 * color.G + 0.11 * color.B > 0.62
	local kit = { Ink = if light then Color3.fromHex("0c0c35") else WHITE, Trim = if light then mix(color, BLACK, 0.45) else mix(color, Color3.fromHex("d8f0ff"), 0.72), Shorts = mix(color, Color3.fromHex("08081c"), 0.86) }
	-- the cloth's own brightness (its lines go from about 10 to 100) decides how far each spot goes to the lighter or darker shade
	local w, h = cloth.Size.X, cloth.Size.Y
	local pixels = cloth:ReadPixelsBuffer(Vector2.zero, cloth.Size)
	-- (stronger than the team's colour itself: the light in Roblox's pictures washes colours out)
	local hue, full, value = color:ToHSV()
	local from = Color3.fromHSV(hue, math.min(1, full * 1.15), value)
	local to = if light then Color3.fromHSV(hue, math.min(1, full * 1.15), value * 0.78) else Color3.fromHSV(hue, full * 0.72, math.min(1, value + 0.28))
	for i = 0, w * h * 4 - 4, 4 do
		local t = math.clamp((0.3 * buffer.readu8(pixels, i) + 0.59 * buffer.readu8(pixels, i + 1) + 0.11 * buffer.readu8(pixels, i + 2) - 18) / 85, 0, 1)
		buffer.writeu8(pixels, i, math.round((from.R + (to.R - from.R) * t) * 255))
		buffer.writeu8(pixels, i + 1, math.round((from.G + (to.G - from.G) * t) * 255))
		buffer.writeu8(pixels, i + 2, math.round((from.B + (to.B - from.B) * t) * 255))
		buffer.writeu8(pixels, i + 3, 255)
	end
	local own = AssetService:CreateEditableImage({ Size = cloth.Size })
	own:WritePixelsBuffer(Vector2.zero, cloth.Size, pixels)
	local function draw(size, middle, scale)
		local image = AssetService:CreateEditableImage({ Size = size })
		image:DrawRectangle(Vector2.zero, size, from, 0, OVER)
		image:DrawImageTransformed(middle, Vector2.one * scale, 0, own, { CombineType = OVER, PivotPoint = own.Size / 2 })
		return image
	end
	-- (the pictures' layout is the body mesh's own: Character.JerseyShell)
	kit.Torso = draw(Vector2.new(708, 1024), Vector2.new(354, 420), 1.8)
	kit.Torso:DrawRectangle(Vector2.new(0, 668), Vector2.new(708, 356), kit.Shorts, 0, OVER)
	kit.Arm = draw(Vector2.new(454, 1024), Vector2.new(227, 190), 1)
	kit.Arm:DrawRectangle(Vector2.new(0, 358), Vector2.new(454, 14), kit.Trim, 0, OVER)
	kit.Arm:DrawRectangle(Vector2.new(0, 372), Vector2.new(454, 652), color, 1, OVER) -- (see-through: the player's own arm)
	kits[hex] = kit
	return kit
end

local tinted = {} -- the digits and the logo in a kit's ink
local function inked(source, ink)
	local key = tostring(source.Size) .. ink:ToHex()
	if not tinted[key] then
		local pixels = source:ReadPixelsBuffer(Vector2.zero, source.Size)
		for i = 0, source.Size.X * source.Size.Y * 4 - 4, 4 do
			buffer.writeu8(pixels, i, math.round(ink.R * 255)) buffer.writeu8(pixels, i + 1, math.round(ink.G * 255)) buffer.writeu8(pixels, i + 2, math.round(ink.B * 255))
		end
		tinted[key] = AssetService:CreateEditableImage({ Size = source.Size })
		tinted[key]:WritePixelsBuffer(Vector2.zero, source.Size, pixels)
	end
	return tinted[key]
end

local MIDDLE = 120.5 -- the middle of the chest in the torso picture
local WIDTHS = { [0] = 167, 107, 156, 158, 174, 157, 161, 165, 163, 159 } -- of 200 (digits.mjs prints them)
local function jersey(kit, job, skin)
	local image = AssetService:CreateEditableImage({ Size = kit.Torso.Size })
	image:WritePixelsBuffer(Vector2.zero, image.Size, kit.Torso:ReadPixelsBuffer(Vector2.zero, image.Size))
	for y = 0, 33 do -- the V collar
		local half = 34 - y
		image:DrawRectangle(Vector2.new(MIDDLE - half - 7, 279 + y), Vector2.new(half * 2 + 14, 1), kit.Trim, 0, OVER)
		image:DrawRectangle(Vector2.new(MIDDLE - half, 279 + y), Vector2.new(half * 2, 1), skin, 0, OVER)
	end
	image:DrawImageTransformed(Vector2.new(MIDDLE, 388), Vector2.one * (132 / logo.Size.X), 0, inked(logo, kit.Ink), { CombineType = BLEND, PivotPoint = logo.Size / 2 })
	if job.n then
		local sheet, k = inked(digits, kit.Ink), 0.5 * 200 / CELL
		local text, total = tostring(job.n), 0
		for c in text:gmatch("%d") do total += WIDTHS[tonumber(c)] * 0.5 + 7 end
		local x = MIDDLE - (total - 7) / 2
		for c in text:gmatch("%d") do
			local n = tonumber(c)
			local wide = WIDTHS[n] * 0.5
			local one = AssetService:CreateEditableImage({ Size = Vector2.new(CELL, CELL) })
			one:WritePixelsBuffer(Vector2.zero, one.Size, sheet:ReadPixelsBuffer(Vector2.new(n % 5 * CELL, n // 5 * CELL), one.Size))
			image:DrawImageTransformed(Vector2.new(x + wide / 2, 492), Vector2.one * k, 0, one, { CombineType = BLEND, PivotPoint = one.Size / 2 })
			x += wide + 7
		end
		if job.captain then
			image:DrawRectangle(Vector2.new(MIDDLE - 52, 556), Vector2.new(104, 5), kit.Ink, 0, OVER)
		end
	end
	return image
end

-- A real kit ----------------------------------------------------------------------------------------------------------------------------------
local pictures = {} -- [image id] = { Size, Pixels }
local function read(id)
	if not pictures[id] then
		local image = AssetService:CreateEditableImageAsync(Content.fromAssetId(id))
		pictures[id] = { Size = image.Size, Pixels = image:ReadPixelsBuffer(Vector2.zero, image.Size) }
		image:Destroy()
	end
	return pictures[id]
end

-- how much of every source pixel falls into each target pixel: the number's edges stay as soft as the shrinking makes them
local function shares(from, scale, count, first, last)
	local out = {}
	for target = first, last do
		local a, b = math.max((target - from) / scale, 0), math.min((target + 1 - from) / scale, count)
		local list = { math.floor(a) }
		for at = list[1], math.ceil(b) - 1 do table.insert(list, math.max(math.min(at + 1, b) - math.max(at, a), 0) * scale) end
		table.insert(out, list)
	end
	return out
end

local function stamp(pixels, size, cell, x, y, scale, wide, ink)
	local font = read(FONT)
	local left, right = math.max(math.floor(x), 0), math.min(math.ceil(x + cell[3] * scale * wide), size.X) - 1
	local top, bottom = math.max(math.floor(y), 0), math.min(math.ceil(y + cell[4] * scale), size.Y) - 1
	local columns, rows = shares(x, scale * wide, cell[3], left, right), shares(y, scale, cell[4], top, bottom)
	for j, row in rows do
		for i, column in columns do
			local cover = 0
			for dy = 2, #row do
				local line, sum = (cell[2] + row[1] + dy - 2) * font.Size.X * 4 + cell[1] * 4 + 3, 0
				for dx = 2, #column do sum += buffer.readu8(font.Pixels, line + (column[1] + dx - 2) * 4) * column[dx] end
				cover += sum * row[dy]
			end
			if cover > 0 then
				local share, at = math.min(cover / 255, 1), ((top + j - 1) * size.X + left + i - 1) * 4
				for c, v in { ink.R, ink.G, ink.B } do buffer.writeu8(pixels, at + c - 1, math.round(buffer.readu8(pixels, at + c - 1) * (1 - share) + v * 255 * share)) end
				buffer.writeu8(pixels, at + 3, math.max(buffer.readu8(pixels, at + 3), math.round(share * 255)))
			end
		end
	end
end

-- the number at a place; gives back how wide it came out
local function number(pixels, size, place, n, ink)
	local text, wide = tostring(n), -place.Gap
	for c in text:gmatch("%d") do wide += CELLS[tonumber(c)][3] * place.Height / 240 + place.Gap end
	local narrow = math.min(place.Most / wide, 1)
	local x = place.Middle - wide * narrow / 2
	for c in text:gmatch("%d") do
		local cell = CELLS[tonumber(c)]
		stamp(pixels, size, cell, x, place.Top, place.Height / 240, narrow, ink)
		x += (cell[3] * place.Height / 240 + place.Gap) * narrow
	end
	return wide * narrow
end

-- white on a dark shirt, dark blue on a light one (KitPrint looks at the back, where its big number goes: the same here)
local function inkFor(torso)
	local sum, count = 0, 0
	for y = 371, 511, 10 do
		for x = 400, 540, 10 do
			local at = (y * torso.Size.X + x) * 4
			sum += 0.3 * buffer.readu8(torso.Pixels, at) + 0.59 * buffer.readu8(torso.Pixels, at + 1) + 0.11 * buffer.readu8(torso.Pixels, at + 2)
			count += 1
		end
	end
	return if sum / count / 255 > 0.6 then Color3.fromRGB(12, 12, 53) else Color3.fromRGB(247, 249, 253)
end

local function printed(id, draw)
	local blank = read(id)
	local pixels = buffer.create(buffer.len(blank.Pixels))
	buffer.copy(pixels, 0, blank.Pixels)
	draw(pixels, blank.Size)
	local image = AssetService:CreateEditableImage({ Size = blank.Size })
	image:WritePixelsBuffer(Vector2.zero, blank.Size, pixels)
	return image
end

-- the pictures of that player's own kit
local blanks = {}
local function realKit(job)
	local torso, rightArm, leftArm = table.unpack(job.kit)
	local ink = if job.ink then Color3.fromHex(job.ink) else inkFor(read(torso))
	for _, id in { rightArm, leftArm } do blanks[id] = blanks[id] or printed(id, function() end) end
	local front = printed(torso, function(pixels, size)
		if not job.n then return end
		local wide = number(pixels, size, CHEST, job.n, ink)
		if job.captain then -- the captain's stripe under the number
			for y = CHEST.Top + CHEST.Height + 9, CHEST.Top + CHEST.Height + 14 do
				for x = math.round(CHEST.Middle - wide / 2), math.round(CHEST.Middle + wide / 2) do
					local at = (y * size.X + x) * 4
					buffer.writeu8(pixels, at, math.round(ink.R * 255)) buffer.writeu8(pixels, at + 1, math.round(ink.G * 255)) buffer.writeu8(pixels, at + 2, math.round(ink.B * 255)) buffer.writeu8(pixels, at + 3, 255)
				end
			end
		end
	end)
	-- (the legs' pictures stay out: a sliver of thigh is all a photo shows, in the shorts' colour, and every picture more takes Roblox seconds to upload)
	return { Torso = front, RightArm = blanks[rightArm], LeftArm = blanks[leftArm] }
end

-- A kit's picture goes straight onto the body, so a sleeve bends with the arm: where it's see-through, the skin is painted in.
local function onSkin(image, skin)
	local size = image.Size
	local pixels = image:ReadPixelsBuffer(Vector2.zero, size)
	local r, g, b = math.round(skin.R * 255), math.round(skin.G * 255), math.round(skin.B * 255)
	local bare = bit32.bor(r, bit32.lshift(g, 8), bit32.lshift(b, 16), 0xFF000000)
	for at = 0, size.X * size.Y * 4 - 4, 4 do
		local alpha = buffer.readu8(pixels, at + 3)
		if alpha == 0 then
			buffer.writeu32(pixels, at, bare)
		elseif alpha < 255 then
			local share = alpha / 255
			buffer.writeu8(pixels, at, math.round(buffer.readu8(pixels, at) * share + r * (1 - share)))
			buffer.writeu8(pixels, at + 1, math.round(buffer.readu8(pixels, at + 1) * share + g * (1 - share)))
			buffer.writeu8(pixels, at + 2, math.round(buffer.readu8(pixels, at + 2) * share + b * (1 - share)))
			buffer.writeu8(pixels, at + 3, 255)
		end
	end
	local out = AssetService:CreateEditableImage({ Size = size })
	out:WritePixelsBuffer(Vector2.zero, size, pixels)
	return out
end

-- the middle of the forearm in an arm's picture: anything drawn there?
local function longSleeve(image)
	return buffer.readu8(image:ReadPixelsBuffer(Vector2.new(image.Size.X * 0.37 // 1, image.Size.Y * 0.54 // 1), Vector2.one), 3) > 8
end

-- the shorts' own colour: the average of the front of the thigh
local function shortsColor(id)
	local leg = read(id)
	local r, g, b, count = 0, 0, 0, 0
	for y = leg.Size.Y * 0.25 // 1, leg.Size.Y * 0.36 // 1, 6 do
		for x = leg.Size.X * 0.27 // 1, leg.Size.X * 0.47 // 1, 6 do
			local at = (y * leg.Size.X + x) * 4
			if buffer.readu8(leg.Pixels, at + 3) > 200 then
				r += buffer.readu8(leg.Pixels, at) g += buffer.readu8(leg.Pixels, at + 1) b += buffer.readu8(leg.Pixels, at + 2) count += 1
			end
		end
	end
	return if count > 0 then Color3.fromRGB(r / count, g / count, b / count) else Color3.fromRGB(10, 14, 53)
end

local function dress(job)
	local look = Players:GetHumanoidDescriptionFromUserIdAsync(job.id)
	look.HeadScale, look.HeightScale, look.WidthScale, look.DepthScale, look.ProportionScale, look.BodyTypeScale = 1, 1, 1, 1, 0, 0
	look.BackAccessory, look.FrontAccessory = "", "" -- (by their kind too, whatever they hang on)
	local them = Players:CreateHumanoidModelFromDescriptionAsync(look, Enum.HumanoidRigType.R15)
	local m = template:Clone()
	m.Name = "League photo"
	local wear, note = nil, nil
	if job.kit then
		local ok, result = pcall(realKit, job)
		if ok then wear = result else note = "its team's kit: " .. tostring(result) end -- (a wrong id, or a picture that isn't the group's: the painted one)
	end
	local kit = if wear then nil else kitOf(job.color)
	wear = wear or { Torso = jersey(kit, job, look.HeadColor), RightArm = kit.Arm, LeftArm = kit.Arm }
	local skin = { Torso = look.TorsoColor, RightArm = look.RightArmColor, LeftArm = look.LeftArmColor, RightLeg = look.RightLegColor, LeftLeg = look.LeftLegColor }
	local shorts = if kit then kit.Shorts else shortsColor(job.kit[4])
	local worn = {}
	for _, part in m:GetChildren() do
		if part:IsA("BasePart") then
			local name = part.Name
			if name == "FakeHead" or name == "Head" then
				part.Color = look.HeadColor
			elseif name ~= "HumanoidRootPart" then
				local side = name:match("^Right") or name:match("^Left") or ""
				local where = if side == "" then "Torso" else side .. (if name:find("Leg") or name:find("Foot") then "Leg" else "Arm")
				part.Color = if name:find("UpperLeg") then shorts else skin[where]
				if wear[where] then
					worn[where] = worn[where] or onSkin(wear[where], skin[where])
					part.TextureContent = Content.fromObject(worn[where])
				end
			end
		end
	end
	-- The game's locker room makes these players from this same model (Player.LeagueTeams): it takes the skin from the parts' colours, the shorts from the
	-- thighs' and the shirt from parts called "<body part>Shell", which it makes as big as the body it puts them on. Here they're half as big, inside the body.
	for _, name in { "UpperTorso", "LowerTorso", "RightUpperArm", "LeftUpperArm", "RightLowerArm", "LeftLowerArm" } do
		local on, where = m[name], if name:find("Torso") then "Torso" else (name:match("^Right") or "Left") .. "Arm"
		if not name:find("LowerArm") or longSleeve(wear[where]) then
			local shell = on:Clone()
			shell:ClearAllChildren()
			shell.Name, shell.Size, shell.CFrame = name .. "Shell", on.Size * 0.5, on.CFrame
			shell.Color, shell.Transparency, shell.CastShadow = WHITE, if where == "Torso" then 0 else 0.01, false
			shell.TextureContent = Content.fromObject(if where == "Torso" then worn.Torso else wear[where])
			shell.Parent = m
		end
	end
	-- (moving effects can't be in a photo)
	for _, d in them:GetDescendants() do
		if d:IsA("LuaSourceContainer") or d:IsA("ParticleEmitter") or d:IsA("Trail") or d:IsA("Beam") or d:IsA("Sparkles") or d:IsA("Fire") or d:IsA("Smoke") then d:Destroy() end
	end
	for _, a in them:GetChildren() do
		local handle = a:IsA("Accessory") and a:FindFirstChild("Handle")
		local own = handle and handle:FindFirstChildWhichIsA("Attachment")
		if own and not OFF[own.Name] and not a:FindFirstChildWhichIsA("WrapLayer", true) then
			for _, part in m:GetChildren() do
				local spot = part:IsA("BasePart") and part:FindFirstChild(own.Name)
				if spot then
					local by = if part.Name == "Head" then HEAD else REST
					local at = CFrame.new(own.Position * by) * own.CFrame.Rotation
					for _, d in handle:GetChildren() do if d:IsA("JointInstance") or d:IsA("Constraint") or d:IsA("WeldConstraint") then d:Destroy() end end
					local mesh = handle:FindFirstChildWhichIsA("SpecialMesh")
					if mesh then mesh.Scale *= by mesh.Offset *= by end
					handle.Size *= by
					handle.Anchored, handle.CanCollide = true, false
					handle.CFrame = spot.WorldCFrame * at:Inverse()
					handle.Name = "Accessory"
					handle.Parent = m
					break
				end
			end
		end
	end
	them:Destroy()
	return m, note
end

-- a team's empty shirt from the front, for the line-up on the site (which prints the numbers on it): { id, shirt = true, kit }
local function shirtOnly(job)
	local wear = realKit(job)
	local m = template:Clone()
	m.Name = "League shirt"
	local torso, front = m.UpperTorso, onSkin(wear.Torso, Color3.fromRGB(24, 26, 38)) -- (the collar: the dark inside)
	for _, part in m:GetChildren() do
		local arm = part.Name:match("^(%a+)UpperArm$")
		if arm then -- hanging a little out to the side
			part.CFrame = torso.CFrame * torso[arm .. "ShoulderRigAttachment"].CFrame * CFrame.Angles(0, 0, math.rad(if arm == "Right" then 16 else -16)) * part[arm .. "ShoulderRigAttachment"].CFrame:Inverse()
			part.TextureContent = Content.fromObject(wear[arm .. "Arm"])
			part.Transparency = 0.01 -- (below the sleeve there's nothing)
			part.Color = WHITE
		elseif part.Name:find("Torso") then
			part.TextureContent = Content.fromObject(front)
		elseif part:IsA("BasePart") then
			part:Destroy()
		end
	end
	for _, d in m:GetDescendants() do if d:IsA("Motor6D") then d:Destroy() end end
	local waist = m.LowerTorso
	local middle = Vector3.new(torso.Position.X, (torso.Position.Y + torso.Size.Y / 2 + waist.Position.Y - waist.Size.Y / 2) / 2, torso.Position.Z)
	local cam = m.ThumbnailCamera
	cam.FieldOfView = 4.8
	cam.CFrame = CFrame.lookAt(middle + Vector3.new(0, 0, 60), middle)
	cam.Focus = CFrame.new(middle)
	return m
end

local function publish(m, job)
	for try = 1, 3 do
		local ok, result = pcall(AssetService.CreatePlatformContentAsync, AssetService, m, Enum.AssetType.Model, {
			Name = (if job.shirt then "League shirt " else "League photo ") .. job.id, Description = if job.shirt then "A team's shirt for the league site" else "A player's photo for the league site", CreatorId = GROUP, CreatorType = Enum.AssetCreatorType.Group, IsPackage = false,
		})
		if ok then return tonumber(tostring(result.Uri):match("%d+")) end
		local code = if typeof(result) == "table" then result.Code else nil
		if try == 3 or not (code == "RateLimited" or (code == "UploadFailed" and result.Retryable)) then
			error(if code then code .. ": " .. tostring(result.Message) else tostring(result), 0)
		end
		task.wait(if code == "RateLimited" then math.min(result.RetryAfter or 30, 60) else 5)
	end
	return nil
end

local results = {}
for _, job in JOBS do
	local ok, result = pcall(function()
		local m, note = (if job.shirt then shirtOnly else dress)(job)
		job.note = note
		if PREVIEW then return PREVIEW(m, job) end
		return publish(m, job)
	end)
	table.insert(results, if ok then { id = job.id, asset = result, note = job.note and job.note:sub(1, 200) } else { id = job.id, error = tostring(result):sub(1, 200) })
end
return results
