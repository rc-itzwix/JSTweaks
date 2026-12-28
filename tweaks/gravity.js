(function () {
    "use strict";

    function isPtr(v) {
        if (v === null || v === undefined) return false;
        if (typeof v === "number") return v !== 0;
        if (typeof v === "string") return v !== "" && v !== "0" && v !== "0x0";
        return true;
    }

    function cls(name) { try { return r_class(name); } catch (_) { return 0; } }
    function msg(obj, sel, a1, a2, a3, a4) { if (!isPtr(obj)) return 0; try { return r_msg2(obj, sel, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (_) { return 0; } }
    function msgMain(obj, sel, a1, a2, a3, a4) { if (!isPtr(obj)) return 0; try { return r_msg2_main(obj, sel, a1 || 0, a2 || 0, a3 || 0, a4 || 0); } catch (_) { return 0; } }
    function ns(str) { try { return r_nsstr(String(str)); } catch (_) { return 0; } }
    function dec(val) { return msg(cls("NSDecimalNumber"), "decimalNumberWithString:", ns(String(val))); }

    var ctrl = msg(cls("SBIconController"), "sharedInstance");
    var mgr = msg(ctrl, "iconManager");
    var rootFC = msg(mgr, "rootFolderController");
    if (!isPtr(rootFC)) rootFC = msg(mgr, "_rootFolderController");

    var folderView = msgMain(rootFC, "rootFolderView");
    if (!isPtr(folderView)) folderView = msgMain(rootFC, "folderView");

    var listView = msgMain(folderView, "currentIconListView");
    if (!isPtr(listView)) {
        var lists = msgMain(folderView, "iconListViews");
        if (isPtr(lists) && Number(msgMain(lists, "count")) > 0) {
            listView = msgMain(lists, "objectAtIndex:", 0);
        }
    }

    if (!isPtr(listView)) return;

    var icons = msgMain(listView, "subviews");
    if (!isPtr(icons) || Number(msgMain(icons, "count")) === 0) return;

    var animator = msgMain(msgMain(cls("UIDynamicAnimator"), "alloc"), "initWithReferenceView:", listView);
    var gravity = msgMain(msgMain(cls("UIGravityBehavior"), "alloc"), "initWithItems:", icons);
    var collision = msgMain(msgMain(cls("UICollisionBehavior"), "alloc"), "initWithItems:", icons);

    msgMain(collision, "setTranslatesReferenceBoundsIntoBoundary:", 1);
    msgMain(gravity, "setValue:forKey:", dec("1.2"), ns("magnitude"));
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

    if (typeof setInterval === "function") {
        setInterval(function () {
            var o = Number(msgMain(device, "orientation"));
            if (o !== lastOrient && angles[o]) {
                lastOrient = o;
                msgMain(gravity, "setValue:forKey:", dec(angles[o]), ns("angle"));
            }
        }, 250);
    }
})();
