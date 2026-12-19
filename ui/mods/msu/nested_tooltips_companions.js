// Companion windows: extra tooltips shown next to a tooltip as part of its stack entry.
// They share its lock, keep it open while hovered, nest their links on top of it and close with it.
// A stack entry (msu-nested data) lists them in "companions": [{ tooltipContainer, tooltipParams }].
MSU.NestedTooltip.Companions = {
	// Links in a companion window get its parameters, e.g. the wearer's entityId, which skill links of an equipped item need to find that item
	mergeParamsForSource : function(_nestedData, _sourceContainer, _params)
	{
		var companions = _nestedData.companions;
		for (var i = 0; i < companions.length; ++i)
		{
			if (companions[i].tooltipContainer.find(_sourceContainer).length === 0)
				continue;
			$.each(companions[i].tooltipParams, function(_key, _value) {
				if (_key === "contentType" || _key === "elementId" || _key === "isTileTooltip" || _key in _params)
					return;
				_params[_key] = _value;
			});
			break;
		}
		return _params;
	},

	// Remove all companion windows of the entry, when the entry itself is removed
	removeAll : function(_nestedData)
	{
		_nestedData.companions.forEach(function(_companion) {
			MSU.NestedTooltip.cleanTooltipContainer(_companion.tooltipContainer);
		});
		_nestedData.companions = [];
	},

	// Switches the progress bars of the companion windows to the lock icon, like startTooltipLocking does for the main window
	showLocked : function(_nestedData)
	{
		_nestedData.companions.forEach(function(_companion) {
			_companion.tooltipContainer.find(".tooltip-progress-bar").css("background-image", 'url("coui://gfx/mods/msu/icons/nested_tooltips_locked.png")');
		});
	},

	// Shows _backendData as a companion window of the stack entry _nestedData.
	// _tooltipParams are the query parameters the window stands for; links in it receive them (see mergeParamsForSource).
	// Returns the window, or null if the entry is no longer on the stack (e.g. closed while the data was queried).
	add : function(_nestedData, _backendData, _tooltipParams)
	{
		if (!_backendData || _backendData.length === 0 || MSU.NestedTooltip.TooltipStack.getStack().indexOf(_nestedData) === -1)
			return null;

		_tooltipParams = _tooltipParams || {};
		var container = MSU.NestedTooltip.getTooltipFromData(_backendData, _backendData[0].contentType || _tooltipParams.contentType);
		container.data("msu-nested", _nestedData);
		var lastContainer = MSU.NestedTooltip.getTooltipContainers(_nestedData).last(); // before the new window is added to the entry
		_nestedData.companions.push({ tooltipContainer : container, tooltipParams : _tooltipParams });

		// Static, without the lock timer; shows the lock icon once the entry is locked (see showLocked)
		$("<div class='tooltip-progress-bar'/>").css("opacity", 1).appendTo(container);
		if (_nestedData.isLocked)
			this.showLocked(_nestedData);

		// Directly after the entry's other windows, so that tooltips nested on top of the entry stay above it
		lastContainer.after(container);
		if (_nestedData.tooltipContainer.hasClass("msu-nested-tooltip-not-hovered"))
			container.addClass("msu-nested-tooltip-not-hovered");
		this.position(_nestedData, container);
		container.velocity({ opacity: 0.99 }, { duration: Screens.TooltipScreen.mTooltipModule.mFadeInTime }); // Anti Alias Fix, like vanilla
		return container;
	},

	// Places the companion directly beside the main window (touching it, so the mouse can move across): left of it, or right if there is no room; top-aligned, within the screen
	position : function(_nestedData, _companion)
	{
		var wnd = Screens.TooltipScreen.mTooltipModule.mParent;
		var main = _nestedData.tooltipContainer;
		var mainOffset = main.offset();

		var left = mainOffset.left - _companion.outerWidth();
		if (left < 0)
			left = mainOffset.left + main.outerWidth();

		left = Math.max(0, Math.min(left, wnd.width() - _companion.outerWidth()));

		var top = Math.max(0, Math.min(mainOffset.top, wnd.height() - _companion.outerHeight()));

		_companion.css({ left: left, top: top });
	}
};
