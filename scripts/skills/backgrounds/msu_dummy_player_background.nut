this.msu_dummy_player_background <- ::inherit("scripts/skills/backgrounds/character_background", {
	m = {},
	function create()
	{
		this.character_background.create();
		this.m.ID = "background.msu_dummy_player";
		this.m.Name = "MSU Dummy Player Background";
		this.m.Icon = "ui/backgrounds/background_40.png";
		this.m.BackgroundDescription = "";
		this.m.GoodEnding = "";
		this.m.BadEnding = "";
		this.m.HiringCost = 90;
		this.m.DailyCost = 8;
		this.m.DailyCostMult = 1.0; // The base create() randomizes this
		this.m.Faces = this.Const.Faces.AllMale;
		this.m.Hairs = this.Const.Hair.YoungMale;
		this.m.HairColors = this.Const.HairColors.Young;
		this.m.Beards = this.Const.Beards.All;
		this.m.Bodies = this.Const.Bodies.Muscular;
	}

	// Overwrite the original function because it rolls random attributes.
	// The dummy player must always have the same stats, so that tooltips which show values based on them are consistent.
	// We assign generic round values similar to what a level 1 background would have
	function buildAttributes()
	{
		local actor = this.getContainer().getActor();
		local b = actor.getBaseProperties();
		b.ActionPoints = 9;
		b.Hitpoints = 50;
		b.Bravery = 50;
		b.Stamina = 100;
		b.MeleeSkill = 50;
		b.RangedSkill = 50;
		b.MeleeDefense = 0;
		b.RangedDefense = 0;
		b.Initiative = 100;
		actor.m.CurrentProperties = b.getClone();
		actor.setHitpoints(b.Hitpoints);
	}

	// Overwrite the original function because it tries to access villages etc. and causes
	// an error when this is triggered during FirstWorldInit bucket
	function buildDescription( _isFinal = false )
	{
	}

	function onAddEquipment()
	{
	}
});
