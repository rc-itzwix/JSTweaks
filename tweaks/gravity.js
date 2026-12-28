// @param: slider | gravForce | Gravity | 1.5 | 0.2-5.0

(() => {
    "use strict";

    function isPtr(v) {
        return v !== null && v !== undefined && v !== 0 && v !== "" && v !== "0" && v !== "0x0";
    }

    function toInt(v) {
        if (typeof v === "number") return v;
        if (typeof v === "string") return parseInt(v, v.indexOf("0x") === 0 ? 16 : 10) || 0;
        return 0;
    }

    function cls(n) { try { return r_class(n); } catch (_) { return 0; } }
    function msg(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; try { return r_msg2(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (_) { return 0; } }
    function msgMain(o, s, a1, a2, a3, a4) { if (!isPtr(o)) return 0; try { return r_msg2_main(o, s, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (_) { return 0; } }
    function ns(s) { return r_nsstr(String(s)); }
    function dec(v) { return msg(cls("NSDecimalNumber"), "decimalNumberWithString:", ns(String(v))); }

    var force = typeof gravForce !== "undefined" ? gravForce : 1.5;

    var ctrl = msg(cls("SBIconController"), "sharedInstance");
    var mgr = msg(ctrl, "iconManager");
    var rootFC = msg(mgr, "rootFolderController");
    if (!isPtr(rootFC)) rootFC = msg(mgr, "_rootFolderController");

    var folderView = msgMain(rootFC, "rootFolderView");
    if (!isPtr(folderView)) folderView = msgMain(rootFC, "folderView");

    var listView = msgMain(folderView, "currentIconListView");
    if (!isPtr(listView)) listView = msgMain(rootFC, "currentIconListView");
    if (!isPtr(listView)) listView = msg(mgr, "currentIconListView");
    if (!isPtr(listView)) {
        var lists = msgMain(folderView, "iconListViews");
        if (isPtr(lists) && toInt(msgMain(lists, "count")) > 0) {
            listView = msgMain(lists, "objectAtIndex:", 0);
        }
    }

    log("[Grav] ctrl=" + ctrl + " mgr=" + mgr + " fv=" + folderView + " lv=" + listView);
    if (!isPtr(listView)) { log("[Grav] ERR: no listView"); return; }

    var icons = msgMain(listView, "subviews");
    var count = isPtr(icons) ? toInt(msgMain(icons, "count")) : 0;
    log("[Grav] icons=" + count);
    if (count === 0) { log("[Grav] ERR: no icons"); return; }

    var animator = msgMain(msgMain(cls("UIDynamicAnimator"), "alloc"), "initWithReferenceView:", listView);
    msgMain(animator, "retain");

    var gravity = msgMain(msgMain(cls("UIGravityBehavior"), "alloc"), "initWithItems:", icons);
    var collision = msgMain(msgMain(cls("UICollisionBehavior"), "alloc"), "initWithItems:", icons);

    msgMain(collision, "setTranslatesReferenceBoundsIntoBoundary:", 1);
    msgMain(gravity, "setValue:forKey:", dec(force), ns("magnitude"));
    msgMain(gravity, "setValue:forKey:", dec("1.5708"), ns("angle"));

    msgMain(animator, "addBehavior:", gravity);
    msgMain(animator, "addBehavior:", collision);

    var device = msgMain(cls("UIDevice"), "currentDevice");
    msgMain(device, "beginGeneratingDeviceOrientationNotifications");

    var lastOrient = -1;
    var angles = {
        1: "1.5708",
        2: "-1.5708",
        3: "0.0",
        4: "3.1416"
    };

    setInterval(() => {
        var o = toInt(msgMain(device, "orientation"));
        if (o !== lastOrient && angles[o]) {
            lastOrient = o;
            msgMain(gravity, "setValue:forKey:", dec(angles[o]), ns("angle"));
        }
    }, 250);

    log("[Grav] OK animator=" + animator);
})();
