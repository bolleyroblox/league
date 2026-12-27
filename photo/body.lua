-- The posed body all league photos are made with (2026-12-27). Run once in Studio (Edit): builds "LeagueBody" from the game's own body
-- (Character.Package) at the photo size, hands behind the back, with its joints (the game's body only bends smoothly at the elbows while
-- they're there: 2026-12-27, the user: "make the hands curved on the site just like it would be on the real game") and Roblox's ThumbnailCamera, plain grey, and
-- leaves it in Workspace.LeagueBody_TEMP. Then it's uploaded to the group as a model; photo.lua dresses a copy of it as each player.
local AssetService, Players = game:GetService("AssetService"), game:GetService("Players")
local package = game:GetService("ServerScriptService").Modules.Character.Package
local AT = Vector3.new(0, 20, 0)
local SCALES = { BodyHeightScale = 1.95, BodyWidthScale = 1, BodyDepthScale = 1, HeadScale = 1.3, BodyProportionScale = 0, BodyTypeScale = 0 }
local r, A = math.rad, CFrame.Angles
local TREE = { { "HumanoidRootPart", "LowerTorso", "Root" }, { "LowerTorso", "UpperTorso", "Waist" }, { "UpperTorso", "Head", "Neck" } }
for _, s in { "Right", "Left" } do
	for _, j in { { "UpperTorso", s .. "UpperArm", s .. "Shoulder" }, { s .. "UpperArm", s .. "LowerArm", s .. "Elbow" }, { s .. "LowerArm", s .. "Hand", s .. "Wrist" },
		{ "LowerTorso", s .. "UpperLeg", s .. "Hip" }, { s .. "UpperLeg", s .. "LowerLeg", s .. "Knee" }, { s .. "LowerLeg", s .. "Foot", s .. "Ankle" } } do table.insert(TREE, j) end
end
local POSE = { RightUpperArm = A(r(-26), 0, r(-3)), LeftUpperArm = A(r(-26), 0, r(3)), RightLowerArm = A(r(18), 0, r(-62)), LeftLowerArm = A(r(18), 0, r(62)) }
local old = workspace:FindFirstChild("LeagueBody_TEMP") if old then old:Destroy() end
local rig = Players:CreateHumanoidModelFromDescriptionAsync(Instance.new("HumanoidDescription"), Enum.HumanoidRigType.R15)
local h = rig:FindFirstChildOfClass("Humanoid") h.RequiresNeck = false h.DisplayDistanceType = Enum.HumanoidDisplayDistanceType.None
rig.HumanoidRootPart.Anchored = true rig:PivotTo(CFrame.new(AT + Vector3.new(0, 0, 60))) rig.Parent = workspace
for _, v in package.Parts_ClassicS15:GetChildren() do if v:IsA("BasePart") then h:ReplaceBodyPartR15(v.Name, v:Clone()) end end
for n, v in SCALES do local s = h:FindFirstChild(n) if s then s.Value = v end end
task.wait(2)
local m = Instance.new("Model") m.Name = "LeagueBody" m.Archivable = true
local body = {}
for _, j in TREE do body[j[2]] = rig[j[2]] end body.HumanoidRootPart = rig.HumanoidRootPart
for _, part in body do
	for _, d in part:GetDescendants() do if not d:IsA("Attachment") then d:Destroy() end end -- (the joints are made new below)
	part.Anchored, part.CanCollide, part.Material = true, false, Enum.Material.SmoothPlastic
	if part:IsA("MeshPart") then part.TextureID = "" end
end
body.HumanoidRootPart.CFrame = CFrame.new(AT) * A(0, r(180), 0)
for _, j in TREE do
	local a, b, n = body[j[1]], body[j[2]], j[3] .. "RigAttachment"
	b.CFrame = a.CFrame * a[n].CFrame * (POSE[j[2]] or CFrame.identity) * b[n].CFrame:Inverse()
end
for n, part in body do part.Parent = m end
body.HumanoidRootPart.Transparency = 1
for _, j in TREE do
	local a, b, n = body[j[1]], body[j[2]], j[3] .. "RigAttachment"
	local joint = Instance.new("Motor6D") joint.Name, joint.Part0, joint.Part1 = j[3], a, b
	joint.C0, joint.C1 = a[n].CFrame * (POSE[j[2]] or CFrame.identity), b[n].CFrame
	joint.Parent = b
end
local face = package.Head:Clone() face.Name = "FakeHead" face.Size = Vector3.one * 1.16 * SCALES.HeadScale face.Anchored = true face.CanCollide = false
for _, d in face:GetDescendants() do if d:IsA("JointInstance") or d:IsA("Constraint") or d:IsA("Attachment") or d:IsA("ValueBase") then d:Destroy() end end
face.CFrame = body.Head.CFrame body.Head.Transparency = 1 face.Parent = m
-- the same view as the photos made by hand (avatars.lua, portraits.py)
local cam = Instance.new("Camera") cam.Name = "ThumbnailCamera" cam.FieldOfView = 6.6
cam.CFrame = CFrame.lookAt(AT + Vector3.new(0, 1.453, 60), AT + Vector3.new(0, 1.453, 0)) cam.Focus = CFrame.new(AT + Vector3.new(0, 1.453, 0)) cam.Parent = m
rig:Destroy()
local holder = Instance.new("Folder") holder.Name = "LeagueBody_TEMP" holder.Archivable = true m.Parent = holder holder.Parent = workspace
