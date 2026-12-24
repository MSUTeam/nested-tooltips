::MSU.QueueBucket.VeryLate.push(function() {
	::MSU.MH.hook("scripts/states/world_state", function(q) {
		// The dummy player must exist for as long as the world does: creating it uses random numbers, and when a mod
		// requests it inside a seeded generation (world generation, town recruits and shop, combat spawns, all seeded from
		// values in the save), lazy creation there would change the result. So it is only created where no seed matters.
		q.init = @(__original) { function init()
		{
			::MSU.__destroyDummyPlayer();
			::MSU.__canCreateDummyPlayer = true;
			::MSU.System.Tooltips.ParsedObjects.clear();

			// New campaign: before the campaign seed is applied, so not during world generation or the starting company's spawn.
			// A load goes through loadCampaign, which creates it after loading.
			if (this.m.CampaignToLoadFileName == null)
				::MSU.getDummyPlayer();
			__original();
		}}.init;

		q.loadCampaign = @(__original) { function loadCampaign( _campaignFileName )
		{
			::MSU.__destroyDummyPlayer();
			::MSU.System.Tooltips.ParsedObjects.clear();
			__original(_campaignFileName);
			::MSU.getDummyPlayer(); // also when vanilla skipped the load (load within 4 seconds of the last one)
		}}.loadCampaign;

		// The dummy player's roster must not end up in the save, so it is destroyed before and recreated after saving.
		// Don't clear ParsedObjects here: saving doesn't destroy any objects (and the weakrefs don't affect saving),
		// and clearing would break Obj links that are still shown, e.g. after an autosave.
		q.saveCampaign = @(__original) { function saveCampaign( _campaignFileName, _campaignLabel = null )
		{
			::MSU.__destroyDummyPlayer();
			__original(_campaignFileName, _campaignLabel);
			::MSU.getDummyPlayer();
		}}.saveCampaign;

		// Destroy the dummy player while the world still exists, so that no stale dummy player
		// is used after returning to the main menu.
		q.onFinish = @(__original) { function onFinish()
		{
			::MSU.__destroyDummyPlayer();
			::MSU.System.Tooltips.ParsedObjects.clear();
			__original();
		}}.onFinish;
	});
});
