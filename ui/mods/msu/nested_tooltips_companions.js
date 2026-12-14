// Companion windows: extra tooltips shown next to a tooltip as part of its stack entry.
// They share its lock, keep it open while hovered, nest their links on top of it and close with it.
// A stack entry (msu-nested data) lists them in "companions": [{ tooltipContainer, tooltipParams }].
MSU.NestedTooltip.Companions = {
	// The companion of the entry whose window contains _sourceContainer, or null if it isn't in a companion
	getCompanionOfSource : function(_nestedData, _sourceContainer)
	{
		var companions = _nestedData.companions;
		for (var i = 0; i < companions.length; ++i)
		{
			if (companions[i].tooltipContainer.find(_sourceContainer).length !== 0)
				return companions[i];
		}
		return null;
	},

	// Links in a companion window get its parameters, and none of the main window's (see onShowTooltipTimerExpired),
	// e.g. the wearer's entityId, which skill links of an equipped item need to find that item
	mergeParams : function(_companion, _params)
	{
		$.each(_companion.tooltipParams, function(_key, _value) {
			if (_key === "contentType" || _key === "elementId" || _key === "isTileTooltip" || _key in _params)
				return;
			_params[_key] = _value;
		});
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
	// _tooltipParams are the query parameters the window stands for; links in it receive them instead of the main window's (see mergeParams).
	// Returns the window, or null if the entry is no longer on the stack (e.g. closed while the data was queried)
	// or its main window is hidden (entered before it locked; see onTooltipEnter).
	add : function(_nestedData, _backendData, _tooltipParams)
	{
		if (!_backendData || _backendData.length === 0 || MSU.NestedTooltip.TooltipStack.getStack().indexOf(_nestedData) === -1)
			return null;
		if (!_nestedData.tooltipContainer.is(":visible"))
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

	// Places the companion beside the entry's other windows (touching them, so the mouse can move across): left of the leftmost, or right of the rightmost.
	// Top-aligned with the main window and within the screen. Never over the tooltip's source if avoidable: the cursor is there,
	// and entering an unlocked tooltip hides the whole entry (onTooltipEnter). Several companions line up side by side.
	position : function(_nestedData, _companion)
	{
		var wnd = Screens.TooltipScreen.mTooltipModule.mParent;
		var width = _companion.outerWidth();
		var height = _companion.outerHeight();
		var maxLeft = Math.max(0, wnd.width() - width);
		var top = Math.max(0, Math.min(_nestedData.tooltipContainer.offset().top, wnd.height() - height));

		// Outer edges of the entry's other windows
		var groupLeft = Infinity;
		var groupRight = -Infinity;
		MSU.NestedTooltip.getTooltipContainers(_nestedData).not(_companion).each(function() {
			var offset = $(this).offset();
			groupLeft = Math.min(groupLeft, offset.left);
			groupRight = Math.max(groupRight, offset.left + $(this).outerWidth());
		});

		var source = _nestedData.sourceContainer;
		var sourceOffset = source.offset();
		var overlapsSource = function(_left)
		{
			return _left < sourceOffset.left + source.outerWidth() && _left + width > sourceOffset.left &&
				top < sourceOffset.top + source.outerHeight() && top + height > sourceOffset.top;
		};

		// First a side where it fits as is, then one where it fits shifted into the screen; both away from the source
		var candidates = [groupLeft - width, groupRight];
		var pick = function(_shift)
		{
			for (var i = 0; i < candidates.length; ++i)
			{
				var left = _shift ? Math.max(0, Math.min(candidates[i], maxLeft)) : candidates[i];
				if (left >= 0 && left <= maxLeft && !overlapsSource(left))
					return left;
			}
			return null;
		};
		var left = pick(false);
		if (left === null)
			left = pick(true);
		if (left === null) // no room away from the source: left of the group, within the screen
			left = Math.max(0, Math.min(candidates[0], maxLeft));

		_companion.css({ left: left, top: top });
	}
};
