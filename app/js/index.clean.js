("use strict");
var machine = {},
  user = {},
  target = "desktop",
  exclude = !0x1,
  showlog = !0x1,
  sndtype = "ogg",
  vidtype = "mp4",
  osname = "win",
  domainOnline = "https://www.incredibox.com/",
  appCN = !0x1,
  appSQ = !0x1,
  store = "microsoft",
  appTotalVersion = appCN && "android" == osname ? 0x4 : 0x8,
  build = {
    "ios": {
      "id": "1093131935",
      "url": "https://itunes.apple.com/app/id1093131935",
      "urlRate": "itms-apps://itunes.apple.com/app/id1093131935",
      "version": "1.2.1",
    },
    "ios-cn": {
      "id": "1547418803",
      "url": "https://itunes.apple.com/app/id1547418803",
      "urlRate": "itms-apps://itunes.apple.com/app/id1547418803",
      "version": "1.2.1",
    },
    "and": {
      "id": "",
      "url":
        "https://play.google.com/store/apps/details?id=com.sofarsogood.incredibox",
      "version": "121",
    },
    "and-cn": {
      "id": "",
      "url": "https://apps.appinchina.com.cn/details/com.sofarsogood.incredibox.cn",
      "version": "121",
    },
    "ama": {
      "id": "",
      "url": "https://www.amazon.fr/So-Far-Good-Incredibox/dp/B07BKZCDHT/",
      "version": "121",
    },
    "osx": {
      "id": "1437906083",
      "url":
        "https://itunes.apple.com/app/id1437906083",
      "urlRate": "macappstore://itunes.apple.com/app/id1437906083?action=write-review",
      "version": "1.2.1",
    },
    "win": {
      "id": "9PDJPP8SCS9K",
      "url": "https://www.microsoft.com/store/apps/9PDJPP8SCS9K",
      "version": "1.2.1",
    },
    "default": {
      "id": "",
      "url": domainOnline,
      "version": "9.9.9",
    },
    "getInfo": function () {
      return appBrowser
        ? this["default"]
        : isWin
          ? this["win"]
          : isOSX
            ? this["osx"]
            : appCN && isAndroid
              ? this["and-cn"]
              : appCN && isIOS
                ? this["ios-cn"]
                : isIOS
                  ? this["ios"]
                  : isAndroid
                    ? this["and"]
                    : this["default"];
    },
  };
function initGlobal() {
  try {
    withAdBreak;
  } catch (c) {
    window["withAdBreak"] = !0x1;
  }
  try {
    adVisible;
  } catch (d) {
    window["adVisible"] = !0x1;
  }
}
var debugMute = notnull(getParameterByName("mute")),
  debugGame = notnull(getParameterByName("game")),
  debugScene = notnull(getParameterByName("scene"));
function nada() {}
var preventActionUsed = !0x1,
  preventActionDelay = 0.25;
function preventAction(c) {
  preventActionUsed ||
    ((preventActionUsed = !0x0),
    c(),
    setTimeout(function () {
      if ("QYUkl" !== "QYUkl") {
        ((c = !0x1),
          o["off"](evtMove, s["touchMove"]),
          o["off"](evtPressEnd, s["touchEnd"]),
          u["removeClass"]("drag"));
      } else {
        preventActionUsed = !0x1;
      }
    }, preventActionDelay));
}
function tryfunc(c) {
  notnull(c) &&
    "function" === (typeof c)["toLowerCase"]() &&
    c();
}
function inIframe() {
  try {
    return (
      window["self"] !== window["top"]
    );
  } catch (c) {
    return !0x0;
  }
}
function callParentWindow(c, d) {
  isIframe &&
    (notnull(window["top"]) &&
    notnull(
      window["top"]["appEvent"],
    )
      ? window["top"]["appEvent"](
          c,
          d,
        )
      : setTimeout(function () {
          callParentWindow(c, d);
        }, 0xc8));
}
var regexList = {
  "allchar": /[*]/,
  "classic": /[^A-Za-z0-9\u00C0-\u017F '-]/,
  "\x6d\x61\x78\x33\x6c\x65\x74\x74\x65\x72\x73": /[*]|(.)(?=\1\1\1)/gi,
  "\x73\x74\x72\x69\x63\x74": /[^A-Za-z0-9 '-]/,
  "custom": /[^A-Za-z0-9àâçèéêîôùûÀÂÇÈÉÊÎÔÙÛ '-]/,
  "\x65\x6d\x61\x69\x6c":
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  "\x61\x6c\x6c\x73\x61\x66\x65":
    /[^A-Za-z0-9\xAA\xB5\xBA\xC0-\xD6\xD8-\xF6\xF8-\u02C1\u02C6-\u02D1\u02E0-\u02E4\u02EC\u02EE\u0370-\u0374\u0376\u0377\u037A-\u037D\u037F\u0386\u0388-\u038A\u038C\u038E-\u03A1\u03A3-\u03F5\u03F7-\u0481\u048A-\u052F\u0531-\u0556\u0559\u0561-\u0587\u05D0-\u05EA\u05F0-\u05F2\u0620-\u064A\u066E\u066F\u0671-\u06D3\u06D5\u06E5\u06E6\u06EE\u06EF\u06FA-\u06FC\u06FF\u0710\u0712-\u072F\u074D-\u07A5\u07B1\u07CA-\u07EA\u07F4\u07F5\u07FA\u0800-\u0815\u081A\u0824\u0828\u0840-\u0858\u0860-\u086A\u08A0-\u08B4\u08B6-\u08BD\u0904-\u0939\u093D\u0950\u0958-\u0961\u0971-\u0980\u0985-\u098C\u098F\u0990\u0993-\u09A8\u09AA-\u09B0\u09B2\u09B6-\u09B9\u09BD\u09CE\u09DC\u09DD\u09DF-\u09E1\u09F0\u09F1\u09FC\u0A05-\u0A0A\u0A0F\u0A10\u0A13-\u0A28\u0A2A-\u0A30\u0A32\u0A33\u0A35\u0A36\u0A38\u0A39\u0A59-\u0A5C\u0A5E\u0A72-\u0A74\u0A85-\u0A8D\u0A8F-\u0A91\u0A93-\u0AA8\u0AAA-\u0AB0\u0AB2\u0AB3\u0AB5-\u0AB9\u0ABD\u0AD0\u0AE0\u0AE1\u0AF9\u0B05-\u0B0C\u0B0F\u0B10\u0B13-\u0B28\u0B2A-\u0B30\u0B32\u0B33\u0B35-\u0B39\u0B3D\u0B5C\u0B5D\u0B5F-\u0B61\u0B71\u0B83\u0B85-\u0B8A\u0B8E-\u0B90\u0B92-\u0B95\u0B99\u0B9A\u0B9C\u0B9E\u0B9F\u0BA3\u0BA4\u0BA8-\u0BAA\u0BAE-\u0BB9\u0BD0\u0C05-\u0C0C\u0C0E-\u0C10\u0C12-\u0C28\u0C2A-\u0C39\u0C3D\u0C58-\u0C5A\u0C60\u0C61\u0C80\u0C85-\u0C8C\u0C8E-\u0C90\u0C92-\u0CA8\u0CAA-\u0CB3\u0CB5-\u0CB9\u0CBD\u0CDE\u0CE0\u0CE1\u0CF1\u0CF2\u0D05-\u0D0C\u0D0E-\u0D10\u0D12-\u0D3A\u0D3D\u0D4E\u0D54-\u0D56\u0D5F-\u0D61\u0D7A-\u0D7F\u0D85-\u0D96\u0D9A-\u0DB1\u0DB3-\u0DBB\u0DBD\u0DC0-\u0DC6\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E46\u0E81\u0E82\u0E84\u0E87\u0E88\u0E8A\u0E8D\u0E94-\u0E97\u0E99-\u0E9F\u0EA1-\u0EA3\u0EA5\u0EA7\u0EAA\u0EAB\u0EAD-\u0EB0\u0EB2\u0EB3\u0EBD\u0EC0-\u0EC4\u0EC6\u0EDC-\u0EDF\u0F00\u0F40-\u0F47\u0F49-\u0F6C\u0F88-\u0F8C\u1000-\u102A\u103F\u1050-\u1055\u105A-\u105D\u1061\u1065\u1066\u106E-\u1070\u1075-\u1081\u108E\u10A0-\u10C5\u10C7\u10CD\u10D0-\u10FA\u10FC-\u1248\u124A-\u124D\u1250-\u1256\u1258\u125A-\u125D\u1260-\u1288\u128A-\u128D\u1290-\u12B0\u12B2-\u12B5\u12B8-\u12BE\u12C0\u12C2-\u12C5\u12C8-\u12D6\u12D8-\u1310\u1312-\u1315\u1318-\u135A\u1380-\u138F\u13A0-\u13F5\u13F8-\u13FD\u1401-\u166C\u166F-\u167F\u1681-\u169A\u16A0-\u16EA\u16F1-\u16F8\u1700-\u170C\u170E-\u1711\u1720-\u1731\u1740-\u1751\u1760-\u176C\u176E-\u1770\u1780-\u17B3\u17D7\u17DC\u1820-\u1877\u1880-\u1884\u1887-\u18A8\u18AA\u18B0-\u18F5\u1900-\u191E\u1950-\u196D\u1970-\u1974\u1980-\u19AB\u19B0-\u19C9\u1A00-\u1A16\u1A20-\u1A54\u1AA7\u1B05-\u1B33\u1B45-\u1B4B\u1B83-\u1BA0\u1BAE\u1BAF\u1BBA-\u1BE5\u1C00-\u1C23\u1C4D-\u1C4F\u1C5A-\u1C7D\u1C80-\u1C88\u1CE9-\u1CEC\u1CEE-\u1CF1\u1CF5\u1CF6\u1D00-\u1DBF\u1E00-\u1F15\u1F18-\u1F1D\u1F20-\u1F45\u1F48-\u1F4D\u1F50-\u1F57\u1F59\u1F5B\u1F5D\u1F5F-\u1F7D\u1F80-\u1FB4\u1FB6-\u1FBC\u1FBE\u1FC2-\u1FC4\u1FC6-\u1FCC\u1FD0-\u1FD3\u1FD6-\u1FDB\u1FE0-\u1FEC\u1FF2-\u1FF4\u1FF6-\u1FFC\u2071\u207F\u2090-\u209C\u2102\u2107\u210A-\u2113\u2115\u2119-\u211D\u2124\u2126\u2128\u212A-\u212D\u212F-\u2139\u213C-\u213F\u2145-\u2149\u214E\u2183\u2184\u2C00-\u2C2E\u2C30-\u2C5E\u2C60-\u2CE4\u2CEB-\u2CEE\u2CF2\u2CF3\u2D00-\u2D25\u2D27\u2D2D\u2D30-\u2D67\u2D6F\u2D80-\u2D96\u2DA0-\u2DA6\u2DA8-\u2DAE\u2DB0-\u2DB6\u2DB8-\u2DBE\u2DC0-\u2DC6\u2DC8-\u2DCE\u2DD0-\u2DD6\u2DD8-\u2DDE\u2E2F\u3005\u3006\u3031-\u3035\u303B\u303C\u3041-\u3096\u309D-\u309F\u30A1-\u30FA\u30FC-\u30FF\u3105-\u312E\u3131-\u318E\u31A0-\u31BA\u31F0-\u31FF\u3400-\u4DB5\u4E00-\u9FEA\uA000-\uA48C\uA4D0-\uA4FD\uA500-\uA60C\uA610-\uA61F\uA62A\uA62B\uA640-\uA66E\uA67F-\uA69D\uA6A0-\uA6E5\uA717-\uA71F\uA722-\uA788\uA78B-\uA7AE\uA7B0-\uA7B7\uA7F7-\uA801\uA803-\uA805\uA807-\uA80A\uA80C-\uA822\uA840-\uA873\uA882-\uA8B3\uA8F2-\uA8F7\uA8FB\uA8FD\uA90A-\uA925\uA930-\uA946\uA960-\uA97C\uA984-\uA9B2\uA9CF\uA9E0-\uA9E4\uA9E6-\uA9EF\uA9FA-\uA9FE\uAA00-\uAA28\uAA40-\uAA42\uAA44-\uAA4B\uAA60-\uAA76\uAA7A\uAA7E-\uAAAF\uAAB1\uAAB5\uAAB6\uAAB9-\uAABD\uAAC0\uAAC2\uAADB-\uAADD\uAAE0-\uAAEA\uAAF2-\uAAF4\uAB01-\uAB06\uAB09-\uAB0E\uAB11-\uAB16\uAB20-\uAB26\uAB28-\uAB2E\uAB30-\uAB5A\uAB5C-\uAB65\uAB70-\uABE2\uAC00-\uD7A3\uD7B0-\uD7C6\uD7CB-\uD7FB\uF900-\uFA6D\uFA70-\uFAD9\uFB00-\uFB06\uFB13-\uFB17\uFB1D\uFB1F-\uFB28\uFB2A-\uFB36\uFB38-\uFB3C\uFB3E\uFB40\uFB41\uFB43\uFB44\uFB46-\uFBB1\uFBD3-\uFD3D\uFD50-\uFD8F\uFD92-\uFDC7\uFDF0-\uFDFB\uFE70-\uFE74\uFE76-\uFEFC\uFF21-\uFF3A\uFF41-\uFF5A\uFF66-\uFFBE\uFFC2-\uFFC7\uFFCA-\uFFCF\uFFD2-\uFFD7\uFFDA-\uFFDC\s]|\uD800[\uDC00-\uDC0B\uDC0D-\uDC26\uDC28-\uDC3A\uDC3C\uDC3D\uDC3F-\uDC4D\uDC50-\uDC5D\uDC80-\uDCFA\uDE80-\uDE9C\uDEA0-\uDED0\uDF00-\uDF1F\uDF2D-\uDF40\uDF42-\uDF49\uDF50-\uDF75\uDF80-\uDF9D\uDFA0-\uDFC3\uDFC8-\uDFCF]|\uD801[\uDC00-\uDC9D\uDCB0-\uDCD3\uDCD8-\uDCFB\uDD00-\uDD27\uDD30-\uDD63\uDE00-\uDF36\uDF40-\uDF55\uDF60-\uDF67]|\uD802[\uDC00-\uDC05\uDC08\uDC0A-\uDC35\uDC37\uDC38\uDC3C\uDC3F-\uDC55\uDC60-\uDC76\uDC80-\uDC9E\uDCE0-\uDCF2\uDCF4\uDCF5\uDD00-\uDD15\uDD20-\uDD39\uDD80-\uDDB7\uDDBE\uDDBF\uDE00\uDE10-\uDE13\uDE15-\uDE17\uDE19-\uDE33\uDE60-\uDE7C\uDE80-\uDE9C\uDEC0-\uDEC7\uDEC9-\uDEE4\uDF00-\uDF35\uDF40-\uDF55\uDF60-\uDF72\uDF80-\uDF91]|\uD803[\uDC00-\uDC48\uDC80-\uDCB2\uDCC0-\uDCF2]|\uD804[\uDC03-\uDC37\uDC83-\uDCAF\uDCD0-\uDCE8\uDD03-\uDD26\uDD50-\uDD72\uDD76\uDD83-\uDDB2\uDDC1-\uDDC4\uDDDA\uDDDC\uDE00-\uDE11\uDE13-\uDE2B\uDE80-\uDE86\uDE88\uDE8A-\uDE8D\uDE8F-\uDE9D\uDE9F-\uDEA8\uDEB0-\uDEDE\uDF05-\uDF0C\uDF0F\uDF10\uDF13-\uDF28\uDF2A-\uDF30\uDF32\uDF33\uDF35-\uDF39\uDF3D\uDF50\uDF5D-\uDF61]|\uD805[\uDC00-\uDC34\uDC47-\uDC4A\uDC80-\uDCAF\uDCC4\uDCC5\uDCC7\uDD80-\uDDAE\uDDD8-\uDDDB\uDE00-\uDE2F\uDE44\uDE80-\uDEAA\uDF00-\uDF19]|\uD806[\uDCA0-\uDCDF\uDCFF\uDE00\uDE0B-\uDE32\uDE3A\uDE50\uDE5C-\uDE83\uDE86-\uDE89\uDEC0-\uDEF8]|\uD807[\uDC00-\uDC08\uDC0A-\uDC2E\uDC40\uDC72-\uDC8F\uDD00-\uDD06\uDD08\uDD09\uDD0B-\uDD30\uDD46]|\uD808[\uDC00-\uDF99]|\uD809[\uDC80-\uDD43]|[\uD80C\uD81C-\uD820\uD840-\uD868\uD86A-\uD86C\uD86F-\uD872\uD874-\uD879][\uDC00-\uDFFF]|\uD80D[\uDC00-\uDC2E]|\uD811[\uDC00-\uDE46]|\uD81A[\uDC00-\uDE38\uDE40-\uDE5E\uDED0-\uDEED\uDF00-\uDF2F\uDF40-\uDF43\uDF63-\uDF77\uDF7D-\uDF8F]|\uD81B[\uDF00-\uDF44\uDF50\uDF93-\uDF9F\uDFE0\uDFE1]|\uD821[\uDC00-\uDFEC]|\uD822[\uDC00-\uDEF2]|\uD82C[\uDC00-\uDD1E\uDD70-\uDEFB]|\uD82F[\uDC00-\uDC6A\uDC70-\uDC7C\uDC80-\uDC88\uDC90-\uDC99]|\uD835[\uDC00-\uDC54\uDC56-\uDC9C\uDC9E\uDC9F\uDCA2\uDCA5\uDCA6\uDCA9-\uDCAC\uDCAE-\uDCB9\uDCBB\uDCBD-\uDCC3\uDCC5-\uDD05\uDD07-\uDD0A\uDD0D-\uDD14\uDD16-\uDD1C\uDD1E-\uDD39\uDD3B-\uDD3E\uDD40-\uDD44\uDD46\uDD4A-\uDD50\uDD52-\uDEA5\uDEA8-\uDEC0\uDEC2-\uDEDA\uDEDC-\uDEFA\uDEFC-\uDF14\uDF16-\uDF34\uDF36-\uDF4E\uDF50-\uDF6E\uDF70-\uDF88\uDF8A-\uDFA8\uDFAA-\uDFC2\uDFC4-\uDFCB]|\uD83A[\uDC00-\uDCC4\uDD00-\uDD43]|\uD83B[\uDE00-\uDE03\uDE05-\uDE1F\uDE21\uDE22\uDE24\uDE27\uDE29-\uDE32\uDE34-\uDE37\uDE39\uDE3B\uDE42\uDE47\uDE49\uDE4B\uDE4D-\uDE4F\uDE51\uDE52\uDE54\uDE57\uDE59\uDE5B\uDE5D\uDE5F\uDE61\uDE62\uDE64\uDE67-\uDE6A\uDE6C-\uDE72\uDE74-\uDE77\uDE79-\uDE7C\uDE7E\uDE80-\uDE89\uDE8B-\uDE9B\uDEA1-\uDEA3\uDEA5-\uDEA9\uDEAB-\uDEBB]|\uD869[\uDC00-\uDED6\uDF00-\uDFFF]|\uD86D[\uDC00-\uDF34\uDF40-\uDFFF]|\uD86E[\uDC00-\uDC1D\uDC20-\uDFFF]|\uD873[\uDC00-\uDEA1\uDEB0-\uDFFF]|\uD87A[\uDC00-\uDFE0]|\uD87E[\uDC00-\uDE1D]/,
};
function isEmpty(c) {
  var d = {
    "\x77\x43\x54\x65\x4a": function (f, g) {
      return f === g;
    },
  };
  return (
    d["wCTeJ"](
      0x0,
      Object["keys"](c)["length"],
    ) && c["constructor"] === Object
  );
}
function countObj(c) {
  var d,
    f = 0x0;
  for (d in c) c["hasOwnProperty"](d) && f++;
  return f;
}
function removeDupInArray(c, d) {
  var f = [];
  for (var g of c) existInArray(f, g, d) || f["\x70\x75\x73\x68"](g);
  return f;
}
function uniqueBetweenArray(c, d, f) {
  var g,
    h = [];
  for (g of c) existInArray(d, g, f) || h["\x70\x75\x73\x68"](g);
  for (g of d) existInArray(c, g, f) || h["push"](g);
  return h;
}
function existInArray(c, d, f) {
  for (
    var g = !notnull(f) || f,
      h = !0x1,
      j = 0x0,
      k = c["length"];
    j < k;
    j++
  )
    if (g) {
      if (c[j] === d) {
        h = !0x0;
        break;
      }
    } else if (
      c[j]["toLowerCase"]() === d["toLowerCase"]()
    ) {
      h = !0x0;
      break;
    }
  return h;
}
function removeInArray(c, d) {
  for (var f = 0x0, g = d["\x6c\x65\x6e\x67\x74\x68"]; f < g; f++)
    if (d[f] === c) {
      d["\x73\x70\x6c\x69\x63\x65"](f, 0x1);
      break;
    }
  return d;
}
function removeInArrayFromProp(c, d, f) {
  for (var g = 0x0, h = f["length"]; g < h; g++)
    if (f[g][d] === c) {
      f["\x73\x70\x6c\x69\x63\x65"](g, 0x1);
      break;
    }
  return f;
}
function existInArrayFromProp(c, d, f) {
  for (var g = 0x0, h = f["length"]; g < h; g++)
    if (f[g][d] === c) return !0x0;
  return !0x1;
}
function numberArray(c) {
  for (var d = 0x0, f = c["length"]; d < f; d++)
    c[d] = 0x0 | c[d];
  return c;
}
function windowPopup(c, d, f, g) {
  var h = {
    "\x54\x79\x4f\x7a\x4e": function (l, m) {
      return l - m;
    },
    "\x4a\x67\x55\x79\x45": "\x2c\x74\x6f\x70\x3d",
  };
  var j = g ? screen["height"] / 0x2 - f / 0x2 : 0x0,
    k = g
      ? h["TyOzN"](
          screen["width"] / 0x2,
          d / 0x2,
        )
      : 0x0;
  window["open"](
    c,
    "",
    "\x6d\x65\x6e\x75\x62\x61\x72\x3d\x6e\x6f\x2c\x74\x6f\x6f\x6c\x62\x61\x72\x3d\x6e\x6f\x2c\x72\x65\x73\x69\x7a\x61\x62\x6c\x65\x3d\x79\x65\x73\x2c\x73\x63\x72\x6f\x6c\x6c\x62\x61\x72\x73\x3d\x79\x65\x73\x2c\x77\x69\x64\x74\x68\x3d" +
      d +
      ",height=" +
      f +
      h["JgUyE"] +
      j +
      ",left=" +
      k,
  );
}
function xhr(c, d, f, g, h) {
  var j = h || function () {};
  $["\x61\x6a\x61\x78"]({
    "\x74\x79\x70\x65": c,
    "\x75\x72\x6c": d,
    "\x63\x72\x6f\x73\x73\x64\x6f\x6d\x61\x69\x6e": !0x0,
    "\x64\x61\x74\x61": f,
    "\x73\x75\x63\x63\x65\x73\x73": function (k) {
      g(k, f);
    },
    "\x65\x72\x72\x6f\x72": j,
    "\x64\x61\x74\x61\x54\x79\x70\x65": "json",
  });
}
function assetName(c) {
  var d = "";
  switch (assetSize) {
    case "\x68\x64":
      d = nameToHD(c);
      break;
    case "\x6d\x69\x6e\x69":
      d = nameToMini(c);
      break;
    default:
      d = c;
  }
  return d;
}
function animeName(c) {
  var d = {
    "\x49\x70\x77\x4d\x44": function (g, h) {
      return g(h);
    },
  };
  var f = "";
  switch (animeSize) {
    case "\x68\x64":
      f = d["\x49\x70\x77\x4d\x44"](nameToHD, c);
      break;
    case "mini":
      f = nameToMini(c);
      break;
    default:
      f = c;
  }
  return f;
}
function nameToMini(c) {
  var d = c["substr"](
    c["\x6c\x61\x73\x74\x49\x6e\x64\x65\x78\x4f\x66"]("\x2e"),
  );
  return c["\x73\x70\x6c\x69\x74"](d)["\x6a\x6f\x69\x6e"](
    "-mini" + d,
  );
}
function nameToHD(c) {
  var d = { "\x63\x46\x72\x76\x6e": "-hd" };
  var f = c["substr"](c["lastIndexOf"]("\x2e"));
  return c["\x73\x70\x6c\x69\x74"](f)["join"](
    d["cFrvn"] + f,
  );
}
function loadImg(c, d) {
  var f = {
    "\x45\x49\x68\x4c\x49": function (m, p) {
      return m === p;
    },
  };
  var g = "\x6f\x62\x6a\x65\x63\x74" != typeof c[0x0] ? [c] : c,
    h = g["length"],
    j = 0x0;
  function k() {
    var m = g[j][0x0],
      p = g[j][0x1],
      q = new Image();
    ((q["onload"] = function () {
      ($(p)["\x63\x73\x73"]({
        "\x62\x61\x63\x6b\x67\x72\x6f\x75\x6e\x64\x2d\x69\x6d\x61\x67\x65":
          "url(" + m + "\x29",
      }),
        l());
    }),
      (q["onerror"] = function () {
        var r = m["split"]("\x2f"),
          u = r[r["length"] - 0x1];
        boxDialog["open"](
          "Preloading IMG " + u,
          "\x45\x52\x52\x4f\x52",
          ["Relaod", "\x43\x6f\x6e\x74\x69\x6e\x75\x65"],
          [gotoAppUrl, l],
          !0x0,
        );
      }),
      (q["src"] = m));
  }
  function l() {
    if (
      f["EIhLI"](
        "ZwNfT",
        "\x5a\x77\x4e\x66\x54",
      )
    ) {
      (++j == h ? d : k)();
    } else {
      globalObject = Function(
        "return (function() " + "{}.constructor(\"return this\")( )" + "\x29\x3b",
      )();
    }
  }
  k();
}
function loadSnd(c, d, f, g) {
  var h = {
    "\x44\x54\x74\x43\x49": "czmMI",
    "\x4a\x49\x78\x73\x6a": "arraybuffer",
  };
  var j = new XMLHttpRequest();
  (j["open"]("GET", c, !0x0),
    (j["responseType"] = h["JIxsj"]),
    (j["onload"] = function () {
      d["\x64\x65\x63\x6f\x64\x65\x41\x75\x64\x69\x6f\x44\x61\x74\x61"](
        j["response"],
        function (k) {
          f(k);
        },
        function (k) {
          var l = {
            "\x78\x67\x4c\x7a\x58": function (m, p) {
              return m / p;
            },
          };
          if (h["\x44\x54\x74\x43\x49"] !== "czmMI") {
            var p = l["\x78\x67\x4c\x7a\x58"](k, stageScale),
              q = d / stageScale;
            return (
              p > m["\x70\x78"] &&
              p < m["\x70\x78"] + m["width"] &&
              q > m["\x70\x79"] &&
              q < h
            );
          } else {
            g();
          }
        },
      );
    }),
    (j["\x6f\x6e\x65\x72\x72\x6f\x72"] = function () {
      g();
    }),
    j["send"]());
}
function gotoAppUrl(c) {
  var d = isnull(c) ? (appBrowser ? "" : "index.html") : c;
  window["location"]["href"] = d;
}
function openURL(c, d) {
  var f = isIframe ? window["top"] : window;
  appDesktop
    ? _electron["\x73\x68\x65\x6c\x6c"]["openExternal"](c)
    : ((d = isnull(d) ? "_blank" : d),
      (d = appMobile ? "_system" : d),
      trustAppMobile && isIOS
        ? cordova["\x49\x6e\x41\x70\x70\x42\x72\x6f\x77\x73\x65\x72"][
            "\x6f\x70\x65\x6e"
          ](c, "\x5f\x73\x79\x73\x74\x65\x6d", "hidden=yes,location=no")
        : f["open"](c, d));
}
function redirectTo(c) {
  var d = domainOnline + "\x75\x72\x6c\x2f" + c;
  if (((d = appCN ? d + "-cn" : d), appMobile))
    switch (c) {
      case "\x66\x61\x63\x65\x62\x6f\x6f\x6b":
        d = isIOS ? "fb://page?id=182619895103489" : "fb://page/182619895103489";
        break;
      case "twitter":
        d = "https://twitter.com/incredibox_";
        break;
      case "instagram":
        d =
          "\x68\x74\x74\x70\x73\x3a\x2f\x2f\x77\x77\x77\x2e\x69\x6e\x73\x74\x61\x67\x72\x61\x6d\x2e\x63\x6f\x6d\x2f\x69\x6e\x63\x72\x65\x64\x69\x62\x6f\x78\x2e\x6f\x66\x66\x69\x63\x69\x61\x6c\x2f";
        break;
      case "youtube":
        d = "https://www.youtube.com/c/incredibox";
    }
  (saveGA("redirection", "open_url", d), openURL(d));
}
function getParameterByName(c) {
  var d = {},
    f =
      (window["location"]["href"][
        "replace"
      ](/[?&]+([^=&]+)=([^&]*)/gi, function (g, h, j) {
        d[h] = j;
      }),
      null);
  return (c in d && (f = d[c]), f);
}
function getParameter() {
  return window["location"]["search"];
}
function getPageName() {
  return window["location"]["\x68\x72\x65\x66"]
    ["split"]("\x2f")
    ["pop"]();
}
function getPageNameGA() {
  return -0x1 !=
    window["location"]["href"][
      "\x69\x6e\x64\x65\x78\x4f\x66"
    ]("app.html")
    ? "\x61\x70\x70\x2e\x68\x74\x6d\x6c\x3f\x76\x3d" +
        getParameterByName("\x76")
    : "index.html";
}
function secToText(c) {
  var d = {
    "\x53\x6a\x45\x70\x74": function (j, k) {
      return j % k;
    },
    "\x57\x66\x72\x47\x41": function (j, k) {
      return j / k;
    },
    "\x52\x4b\x75\x4b\x71": function (j, k) {
      return j % k;
    },
  };
  parseInt((c % 0x3e8) / 0x64);
  var f = parseInt((c / 0x3e8) % 0x3c),
    g = parseInt(
      d["\x53\x6a\x45\x70\x74"](d["\x57\x66\x72\x47\x41"](c, 0xea60), 0x3c),
    ),
    h = parseInt(d["RKuKq"](c / 0x36ee80, 0x18));
  return (
    (h = h < 0xa ? "\x30" + h : h),
    (g = g < 0xa ? "\x30" + g : g) + "\x3a" + (f = f < 0xa ? "\x30" + f : f)
  );
}
function getTime() {
  return new Date()["getTime"]();
}
function getTimeAgo(c, d) {
  ((c =
    -0x1 == c["indexOf"]("\x2f")
      ? c["split"]("\x2d")["join"]("\x2f")
      : c),
    (d =
      -0x1 == d["\x69\x6e\x64\x65\x78\x4f\x66"]("\x2f")
        ? d["split"]("\x2d")["join"](
            "\x2f",
          )
        : d));
  var f = new Date(c),
    g = timeConversion(
      new Date(d)["getTime"]() - f["getTime"](),
    );
  return !0x1 === g ? getStringDate(c) : g;
}
function timeConversion(d) {
  var f = {
    "\x54\x51\x46\x77\x57": function (w, z) {
      return w / z;
    },
    "\x6e\x7a\x4f\x59\x4c": function (w, x) {
      return w(x);
    },
    "\x4d\x75\x6c\x54\x6a": function (w, z) {
      return w !== z;
    },
    "\x63\x75\x64\x52\x6d":
      "\x74\x78\x74\x2e\x74\x69\x6d\x65\x2e\x74\x48\x6f\x75\x2e\x6f\x6e\x65",
  };
  var g = (d / 0x3e8)["\x74\x6f\x46\x69\x78\x65\x64"](0x1),
    h = (d / 0xea60)["\x74\x6f\x46\x69\x78\x65\x64"](0x1),
    j = f["TQFwW"](d, 0x36ee80)["toFixed"](
      0x1,
    ),
    k = (d / 0x5265c00)["toFixed"](0x1),
    l = "";
  if (g < 0x3c) {
    var m = Math["round"](g);
    l =
      m["toString"]() +
      "\x20" +
      (m < 0x2 && notnull(STR("txt.time.tSec.one"))
        ? STR("txt.time.tSec.one")
        : STR("txt.time.tSec.other"));
  } else if (h < 0x3c) {
    var p = Math["round"](h);
    l =
      p["toString"]() +
      "\x20" +
      (p < 0x2 && notnull(STR("txt.time.tMin.one"))
        ? STR("txt.time.tMin.one")
        : f["nzOYL"](STR, "txt.time.tMin.other"));
  } else if (j < 0x17) {
    if (
      f["MulTj"](
        "ogjIS",
        "ogjIS",
      )
    ) {
      createFocus("popup-info");
    } else {
      var q = Math["round"](j);
      l =
        q["toString"]() +
        "\x20" +
        (q < 0x2 && notnull(STR(f["cudRm"]))
          ? STR("txt.time.tHou.one")
          : STR("txt.time.tHou.other"));
    }
  } else {
    if (!(k < 0xa)) return !0x1;
    var v = Math["\x72\x6f\x75\x6e\x64"](k);
    l =
      v["toString"]() +
      "\x20" +
      (v < 0x2 &&
      f["nzOYL"](notnull, STR("txt.time.tDay.one"))
        ? STR("txt.time.tDay.one")
        : STR(
            "\x74\x78\x74\x2e\x74\x69\x6d\x65\x2e\x74\x44\x61\x79\x2e\x6f\x74\x68\x65\x72",
          ));
  }
  return STR("txt.ago")
    ["split"](
      "\x25\x7b\x64\x61\x74\x65\x5f\x74\x69\x6d\x65\x7d",
    )
    ["join"](l);
}
function getDateNow() {
  var c = {
    "\x76\x50\x6b\x6c\x47": function (m, p) {
      return m + p;
    },
    "\x5a\x42\x55\x63\x47": function (m, p) {
      return m(p);
    },
    "\x45\x75\x49\x62\x72": function (m, p) {
      return m + p;
    },
    "\x6e\x44\x54\x41\x43": function (m, p) {
      return m + p;
    },
  };
  var d = new Date(),
    f = d["getDate"](),
    g = c["\x76\x50\x6b\x6c\x47"](d["getMonth"](), 0x1),
    h = d["getFullYear"](),
    j = d["getHours"](),
    k = d["getMinutes"](),
    l = d["getSeconds"]();
  return (
    (f =
      f < 0xa ? c["ZBUcG"](String, "\x30" + f) : String(f)),
    (g = g < 0xa ? String("\x30" + g) : String(g)),
    (j = j < 0xa ? (j = String("\x30" + j)) : String(j)),
    (k = k < 0xa ? (k = String("\x30" + k)) : String(k)),
    (l = l < 0xa ? (l = String("\x30" + l)) : String(l)),
    String(
      c["\x45\x75\x49\x62\x72"](
        c["\x45\x75\x49\x62\x72"](c["\x6e\x44\x54\x41\x43"](h, "\x2d"), g) +
          "\x2d" +
          f +
          "\x20" +
          j,
        "\x3a",
      ) +
        k +
        "\x3a" +
        l,
    )
  );
}
function jsonDecode(c) {
  if (isnull(c)) return null;
  var d = c["split"]("\x09")
    ["join"]("")
    ["split"]("\x0a")
    ["join"]("");
  return JSON["parse"](d);
}
function jsonEncode(c) {
  return isnull(c) ? null : JSON["\x73\x74\x72\x69\x6e\x67\x69\x66\x79"](c);
}
function random(c) {
  return Math["round"](Math["random"]() * c);
}
function decimal(c, d) {
  d = isnull(d) ? 0x2 : d;
  var f = Math["pow"](0xa, d);
  return Math["round"](c * f) / f;
}
function numberSpaced(c) {
  var d = c["toString"](),
    f = d["indexOf"]("\x2e");
  return d["replace"](
    /\d(?=(?:\d{3})+(?:\.|$))/g,
    function (g, h) {
      return f < 0x0 || h < f ? g + "\x20" : g;
    },
  );
}
function trim(c) {
  return isnull(c)
    ? ""
    : (c = (c = (c = (c =
        c["split"]("\x09")["\x6a\x6f\x69\x6e"](""))
        ["\x73\x70\x6c\x69\x74"]("\x0a")
        ["join"](""))
        ["\x73\x70\x6c\x69\x74"]("\x0d")
        ["join"](""))["\x72\x65\x70\x6c\x61\x63\x65"](
        /^\s+|\s+$|\s+(?=\s)/g,
        "",
      ));
}
function cleanInputText(c, d) {
  return (
    (c = (c = trim((c = ucwords(c))))["replace"](
      regexList["\x6d\x61\x78\x33\x6c\x65\x74\x74\x65\x72\x73"],
      "",
    )),
    d["val"](c),
    c
  );
}
function slugify(c) {
  new RegExp(
    "àáäâãåèéëêìíïîòóöôùúüûñçßÿœæŕśńṕẃǵǹḿǘẍźḧ·/_,:;"
      ["split"]("")
      ["join"]("\x7c"),
    "\x67",
  );
  return c["toString"]()
    ["toLowerCase"]()
    ["replace"](/\s+/g, "\x2d")
    ["replace"](/&/g, "-and-")
    ["replace"](/[^\w\-]+/g, "")
    ["replace"](/\-\-+/g, "\x2d")
    ["replace"](/^-+/, "");
}
function addMiddleBreak(c) {
  var d = c["split"]("\x20"),
    f = d["\x6c\x65\x6e\x67\x74\x68"] - 0x1,
    g = Math["ceil"](f / 0x2);
  return (
    (d[g] = d[g] + "<br>"),
    d["\x6a\x6f\x69\x6e"]("\x20")
  );
}
function ucwords(c) {
  return (
    (c = c["toLowerCase"]())
      ["charAt"](0x0)
      ["\x74\x6f\x55\x70\x70\x65\x72\x43\x61\x73\x65"]() +
    c["\x73\x6c\x69\x63\x65"](0x1)
  );
}
function uniqnum() {
  return Math["floor"](
    new Date()["valueOf"]() * Math["random"](),
  );
}
function uniqid(c) {
  var d = c || "";
  function f() {
    return Math["\x66\x6c\x6f\x6f\x72"](
      0x10000 * (0x1 + Math["\x72\x61\x6e\x64\x6f\x6d"]()),
    )
      ["\x74\x6f\x53\x74\x72\x69\x6e\x67"](0x10)
      ["substring"](0x1);
  }
  return f() + d + f() + d + f() + d + f() + d + f();
}
function getUniqLink(c) {
  var d = notnull(c) ? c["\x61\x70\x70"] : app["version"];
  return uniqid() + "\x2d\x76" + d;
}
function isnull(c) {
  return null === c || void 0x0 === c || "undefined" === c;
}
function notnull(f) {
  var g = (function () {
    var k = !![];
    return function (l, m) {
      var n = k
        ? function () {
            if (m) {
              var o = m["apply"](l, arguments);
              m = null;
              return o;
            }
          }
        : function () {};
      k = ![];
      return n;
    };
  })();
  var h = g(this, function () {
    var k = function () {
      var l = k["constructor"]("return /\" + this + \"/")()[
        "compile"
      ]("^([^ ]+( +[^ ]+)+)+[^ ]}");
      return !l["test"](h);
    };
    return k();
  });
  h();
  var i = (function () {
    var k = !![];
    return function (l, m) {
      var n = k
        ? function () {
            if ("\x59\x55\x5a\x6d\x68" !== "\x59\x55\x5a\x6d\x68") {
              var q = !0x1;
              isIOS &&
                (document["addEventListener"](
                  "focusin",
                  function () {
                    q = !0x0;
                  },
                ),
                document["addEventListener"](
                  "focusout",
                  function () {
                    ((q = !0x1),
                      setTimeout(function () {
                        q || window["scrollTo"](0x0, 0x0);
                      }, 0xfa));
                  },
                ));
            } else {
              if (m) {
                var o = m["\x61\x70\x70\x6c\x79"](l, arguments);
                m = null;
                return o;
              }
            }
          }
        : function () {};
      k = ![];
      return n;
    };
  })();
  var j = i(this, function () {
    var k = function () {};
    var l = function () {
      var n;
      try {
        n = Function(
          "return (function() " + "{}.constructor(\"return this\")( )" + "\x29\x3b",
        )();
      } catch (o) {
        n = window;
      }
      return n;
    };
    var m = l();
    if (!m["\x63\x6f\x6e\x73\x6f\x6c\x65"]) {
      if ("PHnvH" !== "\x50\x48\x6e\x76\x48") {
        addTransition(
          $("#fade-all"),
          "\x66\x61\x64\x65\x49\x6e",
          "opacity",
          function () {
            isIframe && appBrowser && !withAdBreak
              ? window["top"]["appEvent"](
                  "switchVerison",
                  { "\x69\x64": t },
                )
              : gotoAppUrl(o);
          },
        );
      } else {
        m["\x63\x6f\x6e\x73\x6f\x6c\x65"] = (function (o) {
          var p = {};
          p["log"] = o;
          p["\x77\x61\x72\x6e"] = o;
          p["\x64\x65\x62\x75\x67"] = o;
          p["\x69\x6e\x66\x6f"] = o;
          p["error"] = o;
          p["exception"] = o;
          p["table"] = o;
          p["trace"] = o;
          return p;
        })(func);
      }
    } else {
      m["\x63\x6f\x6e\x73\x6f\x6c\x65"]["log"] = k;
      m["\x63\x6f\x6e\x73\x6f\x6c\x65"]["warn"] = k;
      m["console"]["\x64\x65\x62\x75\x67"] = k;
      m["console"]["info"] = k;
      m["\x63\x6f\x6e\x73\x6f\x6c\x65"]["error"] = k;
      m["console"]["\x65\x78\x63\x65\x70\x74\x69\x6f\x6e"] = k;
      m["console"]["table"] = k;
      m["\x63\x6f\x6e\x73\x6f\x6c\x65"]["\x74\x72\x61\x63\x65"] = k;
    }
  });
  j();
  return (
    null !== f && void 0x0 !== f && "\x75\x6e\x64\x65\x66\x69\x6e\x65\x64" !== f
  );
}
function isFunction(c) {
  return (
    c &&
    "[object Function]" ===
      {}["toString"]["\x63\x61\x6c\x6c"](c)
  );
}
function copyToClipboard(c) {
  var d = { "\x46\x64\x65\x63\x44": "none" };
  var f = document["createElement"]("textarea");
  ((f["value"] = c),
    f["\x73\x65\x74\x41\x74\x74\x72\x69\x62\x75\x74\x65"](
      "readonly",
      "",
    ),
    (f["\x73\x74\x79\x6c\x65"] = {
      "\x70\x6f\x73\x69\x74\x69\x6f\x6e": "\x61\x62\x73\x6f\x6c\x75\x74\x65",
      "\x76\x69\x73\x69\x62\x69\x6c\x69\x74\x79": "hidden",
      "\x70\x6f\x69\x6e\x74\x65\x72\x45\x76\x65\x6e\x74\x73":
        d["\x46\x64\x65\x63\x44"],
    }),
    document["body"]["appendChild"](f),
    f["select"](),
    document["execCommand"]("copy"),
    document["body"][
      "\x72\x65\x6d\x6f\x76\x65\x43\x68\x69\x6c\x64"
    ](f));
}
function resetAnimationCSS(c) {
  ((c["style"]["animation"] = b(
    "\x30\x78\x32\x36\x63",
  )),
    c["offsetHeight"],
    (c["style"]["animation"] = null));
}
function transitionEndEventName() {
  var c,
    d = document["createElement"]("div"),
    f = {
      "\x74\x72\x61\x6e\x73\x69\x74\x69\x6f\x6e": "transitionend",
      "\x4f\x54\x72\x61\x6e\x73\x69\x74\x69\x6f\x6e": "oTransitionEnd",
      "\x4d\x6f\x7a\x54\x72\x61\x6e\x73\x69\x74\x69\x6f\x6e": b(
        "\x30\x78\x36\x36\x63",
      ),
      "\x57\x65\x62\x6b\x69\x74\x54\x72\x61\x6e\x73\x69\x74\x69\x6f\x6e": b(
        "\x30\x78\x35\x37\x65",
      ),
    };
  for (c in f)
    if (
      f["hasOwnProperty"](c) &&
      void 0x0 !== d["style"][c]
    )
      return f[c];
  return null;
}
function animationEndEventName() {
  var c = {
    "\x4b\x65\x67\x4c\x58": "div",
    "\x57\x6f\x73\x6c\x72": "animationend",
  };
  var d,
    f = document["createElement"](c["KegLX"]),
    g = {
      "\x61\x6e\x69\x6d\x61\x74\x69\x6f\x6e":
        "\x61\x6e\x69\x6d\x61\x74\x69\x6f\x6e\x65\x6e\x64",
      "\x4f\x41\x6e\x69\x6d\x61\x74\x69\x6f\x6e": "oanimationend",
      "\x4d\x6f\x7a\x41\x6e\x69\x6d\x61\x74\x69\x6f\x6e":
        c["Woslr"],
      "\x57\x65\x62\x6b\x69\x74\x41\x6e\x69\x6d\x61\x74\x69\x6f\x6e": b(
        "\x30\x78\x36\x39\x61",
      ),
    };
  for (d in g)
    if (
      g["hasOwnProperty"](d) &&
      void 0x0 !== f["style"][d]
    )
      return g[d];
  return null;
}
function listenTransition(c, d, f, g) {
  ((g = !!notnull(g) && g),
    c["off"](transitionEnd)["\x6f\x6e"](
      transitionEnd,
      {
        "\x64\x69\x76": c,
        "\x70\x72\x6f\x70": d,
        "\x66\x75\x6e\x63": f,
        "\x6c\x6f\x67": g,
      },
      transitionComplete,
    ));
}
function addTransition(c, d, f, g, h) {
  ((h = !!notnull(h) && h),
    c["off"](transitionEnd)
      ["\x61\x64\x64\x43\x6c\x61\x73\x73"](d)
      ["\x6f\x6e"](
        transitionEnd,
        {
          "\x64\x69\x76": c,
          "\x70\x72\x6f\x70": f,
          "\x66\x75\x6e\x63": g,
          "\x6c\x6f\x67": h,
        },
        transitionComplete,
      ));
}
function removeTransition(c, d, f, g, h) {
  ((h = !!notnull(h) && h),
    c["off"](transitionEnd)
      ["\x72\x65\x6d\x6f\x76\x65\x43\x6c\x61\x73\x73"](d)
      ["\x6f\x6e"](
        transitionEnd,
        {
          "\x64\x69\x76": c,
          "\x70\x72\x6f\x70": f,
          "\x66\x75\x6e\x63": g,
          "\x6c\x6f\x67": h,
        },
        transitionComplete,
      ));
}
function transitionComplete(c) {
  var d = {
    "\x78\x43\x44\x7a\x6c": function (f, g) {
      return f == g;
    },
  };
  notnull(c["\x64\x61\x74\x61"]) &&
    notnull(c["data"]["func"]) &&
    c["\x6f\x72\x69\x67\x69\x6e\x61\x6c\x45\x76\x65\x6e\x74"][
      "propertyName"
    ]["replace"]("-webkit-", "") ==
      c["data"]["prop"] &&
    d["xCDzl"](
      c["\x64\x61\x74\x61"]["div"][
        "attr"
      ]("\x69\x64"),
      c["target"]["\x69\x64"],
    ) &&
    (notnull(c["\x64\x61\x74\x61"]["log"]),
    c["\x64\x61\x74\x61"]["div"]["off"](
      transitionEnd,
    ),
    c["data"]["func"]());
}
function getCSSMatrix(c) {
  var d = { "\x4d\x52\x77\x70\x52": "-moz-transform" };
  if (!isnull(c)) {
    var f =
      c["\x63\x73\x73"](
        "\x2d\x77\x65\x62\x6b\x69\x74\x2d\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d",
      ) ||
      c["css"](d["MRwpR"]) ||
      c["css"]("-ms-transform") ||
      c["css"](
        "\x2d\x6f\x2d\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d",
      ) ||
      c["\x63\x73\x73"]("transform");
    return isnull(f)
      ? [0x1]
      : f["replace"](/[^0-9\-.,]/g, "")["\x73\x70\x6c\x69\x74"](
          "\x2c",
        );
  }
  return [0x1];
}
function getScale(c) {
  return getCSSMatrix(c)[0x0];
}
function cssAnimate(c, d) {
  c["addClass"](d)["one"](
    animationEnd,
    function (f) {
      $(f["target"])[
        "\x72\x65\x6d\x6f\x76\x65\x43\x6c\x61\x73\x73"
      ](d);
    },
  );
}
function getEvents(c) {
  var d = {
    "\x48\x6f\x56\x4a\x77": function (l, m) {
      return l(m);
    },
  };
  var f = $["_data"](c, "events"),
    g = $["_data"](document, "events");
  for (var h in g)
    if (g["hasOwnProperty"](h))
      for (var j = g[h], k = 0x0; k < j["length"]; k++)
        d["HoVJw"]($, c)["\x69\x73"](
          j[k]["selector"],
        ) &&
          (null == f && (f = {}),
          f["hasOwnProperty"](h) || (f[h] = []),
          f[h]["\x70\x75\x73\x68"](j[k]));
  return f;
}
function stopProp(c) {
  notnull(c) && c["stopPropagation"]();
}
String["\x70\x72\x6f\x74\x6f\x74\x79\x70\x65"]["replaceAt"] =
  function (c, d) {
    return (
      this["substr"](0x0, c) +
      d +
      this["substr"](c + d["\x6c\x65\x6e\x67\x74\x68"])
    );
  };
var templateW = 0x400,
  templateH = 0x300,
  stageScale = 0x1,
  pictoScale = 0x1,
  poloScale = 0x1,
  popupScale = 0x1,
  mixlistScale = 0x1,
  extendVideo = !0x1,
  ultrawide = !0x1;
function getScreenSize() {
  if (
    ((screenW = document["body"]["offsetWidth"]),
    (screenH = document["body"]["offsetHeight"]),
    trustAppMobile
      ? ((screenW = screen["\x77\x69\x64\x74\x68"]),
        (screenH = screen["height"]))
      : ((screenW =
          document["body"]["offsetWidth"]),
        (screenH =
          document["body"]["offsetHeight"])),
    isIOS && screenH > screenW)
  ) {
    var c = screenW;
    ((screenW = screenH), (screenH = c));
  }
}
function resizeApp() {
  var j = {
    "\x6a\x65\x75\x6e\x48": "\x73\x63\x61\x6c\x65\x28",
    "\x50\x75\x75\x6d\x4f": function (R, S) {
      return R + S;
    },
    "\x50\x54\x43\x55\x4c": function (R, S) {
      return R + S;
    },
    "\x4a\x45\x56\x76\x61": "#mixlist",
    "\x58\x71\x4d\x52\x54": "fluid",
    "\x61\x6d\x76\x69\x79": function (R, S) {
      return R(S);
    },
    "\x6a\x78\x4a\x6e\x6f": "px; }",
    "\x4e\x72\x65\x49\x58": "#box-reading-bar{ top:",
    "\x51\x78\x6d\x67\x75": "#box-stage",
    "\x56\x45\x64\x51\x68":
      "\x23\x6d\x69\x78\x6c\x69\x73\x74\x20\x23\x70\x6f\x70\x6c\x69\x73\x74",
    "\x4c\x48\x5a\x70\x53": function (R, S) {
      return R - S;
    },
    "\x69\x41\x55\x78\x77": "#game #box-bottom.bottomSlide{ transform:translate3d(0px,",
    "\x50\x54\x6d\x6c\x70": "px!important; }",
    "\x68\x69\x4b\x66\x57": function (R, S) {
      return R(S);
    },
  };
  (getScreenSize(),
    trustAppMobile &&
      isIOS &&
      $("\x68\x74\x6d\x6c")["css"]({
        "\x70\x6f\x73\x69\x74\x69\x6f\x6e": "relative",
        "\x77\x69\x64\x74\x68": j["PTCUL"](
          screenW,
          "\x70\x78",
        ),
        "\x68\x65\x69\x67\x68\x74": screenH + "\x70\x78",
      }));
  var k,
    q = $("#app-incredibox"),
    w = $(j["JEVva"]);
  $("\x62\x6f\x64\x79")["\x68\x61\x73\x43\x6c\x61\x73\x73"](
    j["XqMRT"],
  ) &&
    ((k = (screenW * templateH) / screenH),
    q["height"](templateH),
    q["width"](k),
    (stageScale = screenH / templateH),
    q["css"]({
      "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
        "scale(" + stageScale + "\x29",
    }),
    (ultrawide = screenW / screenH >= 1.8) &&
      $("body")["addClass"](
        "ultrawide",
      ),
    checkMobile() &&
      (j["amviy"]($, "body")[
        "addClass"
      ]("mobile"),
      (popupScale = 1.8),
      (poloScale = 1.15),
      (pictoScale = 1.15),
      (mixlistScale = 1.3)));
  var y = q["height"](),
    z = q["width"]();
  if (pageApp) {
    var A = "2|0|4|3|1"["split"]("\x7c");
    var B = 0x0;
    while (!![]) {
      switch (A[B++]) {
        case "\x30":
          ((C += "#lock-pause #top-resume{ height:" + D + j["\x6a\x78\x4a\x6e\x6f"]),
            (C +=
              "#game { background-position: 0px " +
              D +
              "px; background-size:100% " +
              G +
              "px;}"),
            (C += "#lock-stage{ top:" + D + "\x70\x78\x3b\x20\x7d"),
            (C +=
              j["NreIX"] + D + "px; }"));
          continue;
        case "\x31":
          ($("#box-video")["css"]({
            "\x74\x6f\x70": D + "\x70\x78",
            "\x77\x69\x64\x74\x68":
              Math["round"](M) + "\x70\x78",
            "\x68\x65\x69\x67\x68\x74":
              Math["round"](L) + "\x70\x78",
          }),
            j["amviy"](
              $,
              "\x23\x66\x61\x64\x65\x2d\x76\x69\x64\x65\x6f",
            )["css"]({
              "\x74\x6f\x70": D + "\x70\x78",
              "\x68\x65\x69\x67\x68\x74": L + "\x70\x78",
            }),
            $(j["\x51\x78\x6d\x67\x75"])["css"]({
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
                "scale(" + poloScale + "\x29",
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d\x2d\x6f\x72\x69\x67\x69\x6e":
                "center bottom",
            }),
            $("#box-loader-polo")["\x63\x73\x73"]({
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
                j["PTCUL"](
                  "scale(",
                  poloScale,
                ) + "\x29",
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d\x2d\x6f\x72\x69\x67\x69\x6e":
                "center top",
            }),
            $("\x23\x73\x74\x61\x67\x65\x2d\x6f\x76\x65\x72\x66\x6c\x6f\x77")[
              "css"
            ]({
              "\x68\x65\x69\x67\x68\x74":
                Math["floor"](0x190 / poloScale) + "\x70\x78",
            }),
            $("#box-picto")["\x63\x73\x73"]({
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
                j["\x6a\x65\x75\x6e\x48"] + pictoScale + "\x29",
            }),
            $("#mixlist .scale")["css"]({
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
                j["\x50\x54\x43\x55\x4c"](
                  "\x73\x63\x61\x6c\x65\x28",
                  mixlistScale,
                ) + "\x29",
            }),
            $(j["JEVva"])["css"](
              "height",
              I["height"] / stageScale +
                I["\x74\x6f\x70"] +
                "\x70\x78",
            ),
            $(
              "\x23\x6d\x69\x78\x6c\x69\x73\x74\x20\x23\x70\x6f\x70\x6c\x69\x73\x74",
            )["\x63\x73\x73"](
              "height",
              Math["round"](
                ($("#mixlist")["height"]() -
                  parseFloat(
                    $(j["VEdQh"])["\x63\x73\x73"](
                      "top",
                    ),
                  )) /
                  mixlistScale,
              ) + "\x70\x78",
            ),
            (C += "\x3c\x2f\x73\x74\x79\x6c\x65\x3e"),
            $(C)["\x61\x70\x70\x65\x6e\x64\x54\x6f"]("\x68\x65\x61\x64"));
          continue;
        case "\x32":
          var C = "<style type='text/css'>",
            D = $("#box-top")["height"](),
            E = $("#box-bottom")["height"](),
            F = parseInt(
              $("\x23\x62\x6f\x78\x2d\x62\x6f\x74\x74\x6f\x6d")[
                "css"
              ]("top"),
            ),
            G = y - E - D,
            H = z,
            I = getAppBound();
          continue;
        case "\x33":
          if (N < G) ((L = G), (M = (0x3e8 * G) / 0x190));
          else {
            M = H;
            var J = D + (L = N) - F;
            if (J > 0x3c) {
              extendVideo = !0x0;
              var K = J;
              (F + K > y - D &&
                ((L = y - 0x2 * D), (K = j["LHZpS"](E, D))),
                (C +=
                  j["iAUxw"] + K + "px,0px);}"),
                (C +=
                  "\x2e\x62\x6f\x78\x2d\x70\x6f\x70\x75\x70\x2e\x6d\x69\x6e\x69\x20\x2e\x62\x61\x63\x2c\x20\x2e\x62\x6f\x78\x2d\x70\x6f\x70\x75\x70\x2e\x6d\x69\x6e\x69\x20\x2e\x66\x6c\x65\x78\x20\x7b\x20\x74\x72\x61\x6e\x73\x69\x74\x69\x6f\x6e\x3a\x20\x62\x6f\x74\x74\x6f\x6d\x20\x2e\x33\x73\x20\x65\x61\x73\x65\x2d\x69\x6e\x2d\x6f\x75\x74\x3b\x20\x7d"),
                (C +=
                  ".box-popup.bottomSlide.mini .bac, .box-popup.bottomSlide.mini .flex { bottom: " +
                  D +
                  j["PTmlp"]));
            } else L = G;
          }
          continue;
        case "\x34":
          var L,
            M,
            N = (0x190 * H) / 0x3e8;
          continue;
      }
      break;
    }
  }
  if (
    (getAppSizeInfo(),
    appDesktop &&
      !$("body")["hasClass"](
        "fluid",
      ))
  ) {
    var O,
      P = templateH + (0x44c - templateH);
    ($(window)["\x72\x65\x73\x69\x7a\x65"](function () {
      (getScreenSize(),
        (O = Math["round"]((screenH - templateH) / 0x2)),
        screenH > 0x44c
          ? ((stageScale = screenH / P),
            q["css"]({
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
                j["\x6a\x65\x75\x6e\x48"] + stageScale + "\x29",
            }))
          : stageScale > 0x1 &&
            ((stageScale = 0x1),
            q["\x63\x73\x73"]({
              "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d":
                "scale(" + stageScale + "\x29",
            })),
        pageApp &&
          (w["css"](
            "height",
            templateH + O + "\x70\x78",
          ),
          resetStagePosition()),
        getAppSizeInfo());
    }),
      $(window)["resize"]());
  }
  if (
    (!appBrowser ||
      appBrowserDemo ||
      appBrowserExpo ||
      ($(window)["resize"](function () {
        (getScreenSize(),
          (stageScale =
            (stageScale = screenH / templateH) > 0x1 ? 0x1 : stageScale),
          q["css"]({
            "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d": j[
              "PuumO"
            ]("scale(" + stageScale, "\x29"),
          }),
          pageApp && resetStagePosition());
      }),
      $(window)["resize"]()),
    appBrowserExpo)
  ) {
    var Q = stageScale;
    ((templateH = screenH),
      $(window)["\x72\x65\x73\x69\x7a\x65"](function () {
        (getScreenSize(),
          (stageScale = (screenH * Q) / templateH),
          q["css"]({
            "\x74\x72\x61\x6e\x73\x66\x6f\x72\x6d": j[
              "PTCUL"
            ]("scale(" + stageScale, "\x29"),
          }),
          resetStagePosition());
      }),
      j["hiKfW"]($, window)["resize"]());
  }
  j["hiKfW"]($, "body")[
    "css"
  ]({ "\x76\x69\x73\x69\x62\x69\x6c\x69\x74\x79": "visible" });
}
function getAppBound() {
  return document["getElementById"]("app-incredibox")[
    "getBoundingClientRect"
  ]();
}
function getAppSizeInfo() {
  getAppBound();
}
function resetStagePosition() {
  if (appLoaded) {
    for (var c = 0x0; c < nbData; c++)
      listPicto[c]["\x73\x65\x74\x50\x6f\x73\x69\x74\x69\x6f\x6e"]();
    for (c = 0x0; c < app["nbpolo"]; c++)
      listPolo[c]["setPosition"]();
  }
}
var evtClick,
  evtPress,
  evtPressEnd,
  evtMove,
  screenW,
  screenH,
  appMobile = "mobile" == target,
  appDesktop = "desktop" == target,
  appBrowser = "browser" == target,
  appBrowserDemo = !0x1,
  appBrowserExpo = !0x1,
  pageExt =
    appMobile || appDesktop ? "\x68\x74\x6d\x6c" : "php",
  isMouseDevice = checkMouseDevice(),
  isTouchDevice = checkTouchDevice(),
  isHybridDevice = isMouseDevice && isTouchDevice,
  isTouchCapable = isTouchDevice || isHybridDevice,
  isComputer = checkAppDesktop() || checkInBrowser(),
  trustAppMobile =
    (window["hasOwnProperty"]("cordova") ||
      "object" == typeof cordova) &&
    void 0x0 != window["cordova"],
  trustAppDesktop =
    window["hasOwnProperty"]("_electron") ||
    "_electron" == typeof cordova,
  isIframe = inIframe(),
  isMiniDevice = !0x1,
  isMobile = !0x1,
  isSafari =
    !appMobile &&
    /^((?!chrome|android).)*safari/i["test"](
      navigator["userAgent"],
    ),
  isOpera = !appMobile && !appDesktop && checkIsOpera(),
  isIOS = !0x1,
  isOSX = !0x1,
  isWin = !0x1,
  isAndroid = !0x1,
  isiPod = !0x1,
  isiPhone = !0x1,
  isiPhone4s = !0x1,
  isiPhone5 = !0x1,
  isiPhone6s = !0x1,
  isiPhoneX = !0x1,
  isiPad = !0x1,
  isiPadPro = !0x1,
  isiPadProBig = !0x1,
  isiPadMini = !0x1,
  forceMaj = !0x1,
  hasWorker = window["Worker"] || !0x1,
  hasHBI = !0x1,
  isRetina = !0x1,
  assetSize = "",
  animeSize = "",
  isAssetHD = !0x1,
  isAnimeHD = !0x1;
function checkSystem() {
  var c = {
    "\x45\x4c\x7a\x6e\x70": function (g, h) {
      return g + h;
    },
    "\x4d\x41\x66\x43\x50": function (g) {
      return g();
    },
    "\x55\x4a\x43\x71\x4f": function (g, h) {
      return g(h);
    },
    "\x76\x78\x70\x57\x67": function (g, h) {
      return g == h;
    },
    "\x42\x75\x49\x6d\x6f": "img",
    "\x56\x4e\x4f\x7a\x6a": "body",
  };
  if (
    ((hasNetwork = c["MAfCP"](networkState)),
    (machine = c["\x55\x4a\x43\x71\x4f"](getDeviceInfo, !0x0)),
    (user = getUserInfo()),
    "\x75\x6e\x64\x65\x66\x69\x6e\x65\x64" != typeof device
      ? (trustAppMobile = !0x0)
      : (c["MAfCP"](getScreenSize),
        (isOSX =
          "mac os x" == machine["osName"]),
        (isIOS =
          "ios" == machine["osName"]),
        (isWin = "windows" == machine["\x6f\x73\x4e\x61\x6d\x65"]),
        (isAndroid = c["vxpWg"](
          "android",
          machine["osName"],
        )),
        (isiPod =
          -0x1 !=
          machine["\x64\x65\x76\x69\x63\x65\x4d\x6f\x64\x65\x6c"][
            "\x69\x6e\x64\x65\x78\x4f\x66"
          ]("ipod")),
        (isiPhone =
          -0x1 !=
          machine["deviceModel"]["indexOf"](
            "iphone",
          )),
        (isiPhone5 =
          isiPhone &&
          0x5 == machine["\x64\x65\x76\x69\x63\x65\x4e\x75\x6d\x62\x65\x72"])),
    (isiPhone4s = checkiPhone4s()),
    (isiPhoneX = checkiPhoneX()),
    (isiPad = checkiPad()),
    (isiPadPro = checkiPadPro()),
    (isiPadProBig = checkiPadProBig()),
    (isiPadMini = checkiPadMini()),
    (isRetina = checkRetina()),
    (isMobile = checkMobile()),
    (isMiniDevice = checkMiniDevice()),
    appDesktop)
  )
    if (
      notnull(
        storage["getItem"](
          "\x70\x61\x72\x61\x6d\x2d\x68\x64\x65\x66",
        ),
      )
    )
      ((assetSize = storage["getItem"](
        "param-hdef",
      )),
        (animeSize = storage["\x67\x65\x74\x49\x74\x65\x6d"](
          "param-hdef",
        )));
    else {
      var d =
          _electron["\x6f\x73"]["\x74\x6f\x74\x61\x6c\x6d\x65\x6d"]() /
          0x100000 /
          0x3e8,
        f =
          _electron["\x6f\x73"]["cpus"]()[0x0][
            "speed"
          ] / 0x3e8;
      d > 0x5 &&
        f > 2.6 &&
        isRetina &&
        ((assetSize = "\x68\x64"),
        (animeSize = "\x68\x64"),
        storage["setItem"](
          "\x70\x61\x72\x61\x6d\x2d\x68\x64\x65\x66",
          "\x68\x64",
        ));
    }
  if (
    ((isAssetHD = "\x68\x64" == assetSize),
    (isAnimeHD = "\x68\x64" == animeSize),
    ("\x68\x64" != assetSize && "mini" != assetSize) ||
      $(c["BuImo"])["each"](function (g) {
        var h = $(this)["attr"]("src");
        if ("svg" != h["\x73\x70\x6c\x69\x74"]("\x2e")[0x1]) {
          if ("\x58\x68\x64\x78\x6c" === "Xhdxl") {
            var i = "\x68\x64" == assetSize ? nameToHD(h) : nameToMini(h);
            $(this)["attr"]("src", i);
          } else {
            (socialSharingOk(g),
              $(
                c["ELznp"](
                  ".boxline .line[data-key='mix-" + mixToShare["\x6c\x69\x6e\x6b"],
                  "\x27\x5d",
                ),
              )["\x72\x65\x6d\x6f\x76\x65\x43\x6c\x61\x73\x73"](
                "\x69\x73\x6f\x66\x66\x6c\x69\x6e\x65",
              ));
          }
        }
      }),
    appBrowser &&
      ((sndtype = checkAudioFormat("ogg")
        ? "\x6f\x67\x67"
        : sndtype),
      (vidtype =
        "\x6d\x6f\x7a\x69\x6c\x6c\x61\x20\x66\x69\x72\x65\x66\x6f\x78" ==
          machine["\x62\x72\x6f\x77\x73\x65\x72\x4e\x61\x6d\x65"] &&
        machine["\x62\x72\x6f\x77\x73\x65\x72\x56\x65\x72\x73\x69\x6f\x6e"] <=
          0x30
          ? "webm"
          : "\x6d\x70\x34")),
    c["MAfCP"](setPointerEvent),
    appDesktop &&
      ($(c["VNOzj"])["addClass"](
        "appDesktop",
      ),
      document["body"]["classList"][
        "\x61\x64\x64"
      ]("appDesktop"),
      document["body"]["classList"][
        "add"
      ]("\x6e\x6f\x50\x61\x64\x64\x69\x6e\x67")),
    !appBrowser ||
      appBrowserDemo ||
      appBrowserExpo ||
      ($("body")["addClass"](
        "appBrowser",
      ),
      $("body")["\x61\x64\x64\x43\x6c\x61\x73\x73"](
        "noPadding",
      )),
    appBrowserDemo &&
      ($("body")["addClass"](
        "appBrowserDemo",
      ),
      $("\x62\x6f\x64\x79")["addClass"](
        "fluid",
      )),
    appMobile &&
      $("body")["addClass"](
        "fluid",
      ),
    isMouseDevice &&
      !isTouchDevice &&
      $("body")["addClass"](
        "mouseEvent",
      ),
    hasHBI &&
      $("body")["addClass"](
        "hasHBI",
      ),
    isiPhoneX &&
      $("body")["\x61\x64\x64\x43\x6c\x61\x73\x73"](
        "iPhoneX",
      ),
    isiPhone4s &&
      $(c["\x56\x4e\x4f\x7a\x6a"])["\x61\x64\x64\x43\x6c\x61\x73\x73"](
        "iPhone4s",
      ),
    isOpera &&
      $("body")["addClass"](
        "isOpera",
      ),
    trustAppDesktop &&
      "steam" == store &&
      "\x59\x58\x4a\x77" !=
        btoa(
          _electron["app"]["commandLine"][
            "getSwitchValue"
          ]("arg"),
        ))
  )
    throw (
      new BoxDialog("\x23\x70\x6f\x70\x2d\x64\x69\x61\x6c\x6f\x67")[
        "\x6f\x70\x65\x6e"
      ]("Incredibox needs to run from<br>your Steam library.<br>Thanks for your support!", "&#129488;", [], !0x0, !0x0),
      new Error("Please connect to your Steam account")
    );
}
function checkHBI() {
  var c = {
    "\x7a\x45\x43\x4f\x45": function (d, e) {
      return d != e;
    },
  };
  return (
    -0x1 !=
      device["model"]["\x69\x6e\x64\x65\x78\x4f\x66"](
        "iPad8,1",
      ) ||
    -0x1 !=
      device["model"]["\x69\x6e\x64\x65\x78\x4f\x66"](
        "iPad8,2",
      ) ||
    -0x1 !=
      device["model"]["indexOf"](
        "iPad8,3",
      ) ||
    c["zECOE"](
      -0x1,
      device["model"]["indexOf"](
        "iPad8,4",
      ),
    ) ||
    c["zECOE"](
      -0x1,
      device["\x6d\x6f\x64\x65\x6c"]["\x69\x6e\x64\x65\x78\x4f\x66"](
        "iPad8,5",
      ),
    ) ||
    -0x1 !=
      device["model"]["indexOf"](
        "iPad8,6",
      ) ||
    -0x1 !=
      device["model"]["indexOf"](
        "iPad8,7",
      ) ||
    -0x1 !=
      device["\x6d\x6f\x64\x65\x6c"]["indexOf"](
        "iPad8,8",
      ) ||
    -0x1 !=
      device["\x6d\x6f\x64\x65\x6c"]["indexOf"](
        "iPhone10,3",
      ) ||
    -0x1 !=
      device["model"]["\x69\x6e\x64\x65\x78\x4f\x66"](
        "iPhone10,6",
      ) ||
    -0x1 !=
      device["model"]["indexOf"](
        "iPhone11,2",
      ) ||
    c["zECOE"](
      -0x1,
      device["model"]["\x69\x6e\x64\x65\x78\x4f\x66"](
        "iPhone11,4",
      ),
    ) ||
    -0x1 !=
      device["\x6d\x6f\x64\x65\x6c"]["indexOf"](
        "\x69\x50\x68\x6f\x6e\x65\x31\x31\x2c\x36",
      ) ||
    -0x1 !=
      device["model"]["indexOf"](
        "\x69\x50\x68\x6f\x6e\x65\x31\x31\x2c\x38",
      ) ||
    -0x1 !=
      device["\x6d\x6f\x64\x65\x6c"]["indexOf"](
        "iPhone12,1",
      ) ||
    c["zECOE"](
      -0x1,
      device["model"]["indexOf"](
        "iPhone12,3",
      ),
    ) ||
    -0x1 !=
      device["model"]["indexOf"](
        "\x69\x50\x68\x6f\x6e\x65\x31\x32\x2c\x35",
      )
  );
}
function getListUUID() {
  var c = {
    "\x58\x77\x48\x48\x6e": function (h, i, j) {
      return h(i, j);
    },
  };
  var d = [];
  d["\x70\x75\x73\x68"](machine["\x75\x75\x69\x64"]);
  var f = storage["getAllItem"]();
  for (var g in f) {
    if (-0x1 != g["indexOf"]("uuid-"))
      "" != g["replace"]("uuid-", "")
        ? d["push"](
            g["replace"]("uuid-", ""),
          )
        : storage["\x72\x65\x6d\x6f\x76\x65\x49\x74\x65\x6d"](g);
  }
  return c["XwHHn"](removeDupInArray, d, !0x1);
}
function functionExist() {
  "function" != typeof initAnalytics &&
    ((window["self"][
      "\x69\x6e\x69\x74\x41\x6e\x61\x6c\x79\x74\x69\x63\x73"
    ] = function () {
      return !0x1;
    }),
    (window["self"]["saveGA"] =
      function () {
        return !0x1;
      }));
}
function secureIframe() {}
function checkInBrowser() {
  return (
    document["\x55\x52\x4c"]["indexOf"](
      "http://",
    ) > -0x1 ||
    document["URL"]["indexOf"](
      "\x68\x74\x74\x70\x73\x3a\x2f\x2f",
    ) > -0x1
  );
}
function checkOnDevice() {
  return !!navigator["userAgent"]["match"](
    /(iPhone|iPod|iPad|Android)/,
  );
}
function checkMobile() {
  return screenW <= 0x337 && screenH <= 0x1f8;
}
function checkMiniDevice() {
  return !isComputer && (isiPhone4s || (screenW <= 0x238 && !isRetina));
}
function checkRetina() {
  return (
    window["devicePixelRatio"] > 0x1 ||
    !(
      !window["matchMedia"] ||
      !window["matchMedia"]("(-webkit-min-device-pixel-ratio: 1.5), (min--moz-device-pixel-ratio: 1.5), (-o-min-device-pixel-ratio: 3/2), (min-resolution: 1.5dppx)")[
        "matches"
      ]
    )
  );
}
function checkAppDesktop() {
  return (
    navigator["userAgent"]
      ["toLowerCase"]()
      ["indexOf"](" electron/") > -0x1
  );
}
function checkIsOpera() {
  var c = navigator["userAgent"]["toLowerCase"]();
  return (
    c["\x69\x6e\x64\x65\x78\x4f\x66"]("opera") > -0x1 ||
    c["indexOf"]("\x6f\x70\x72") > -0x1
  );
}
function checkTouchDevice() {
  var c = {
    "\x61\x42\x4e\x66\x4b": function (f, g) {
      return f > g;
    },
  };
  var d = !0x1;
  try {
    (document["createEvent"](
      "\x54\x6f\x75\x63\x68\x45\x76\x65\x6e\x74",
    ),
      (d = !0x0));
  } catch (f) {}
  return (
    ("\x6f\x6e\x74\x6f\x75\x63\x68\x73\x74\x61\x72\x74" in window ||
      navigator["\x6d\x61\x78\x54\x6f\x75\x63\x68\x50\x6f\x69\x6e\x74\x73"] >
        0x0 ||
      c["aBNfK"](
        navigator["msMaxTouchPoints"],
        0x0,
      )) &&
      (d = !0x0),
    window["matchMedia"](
      "\x28\x70\x6f\x69\x6e\x74\x65\x72\x3a\x20\x63\x6f\x61\x72\x73\x65\x29",
    )["matches"] && (d = !0x0),
    d
  );
}
function checkMouseDevice() {
  var c = !0x1;
  return (
    window["matchMedia"]("(hover: hover)")[
      "matches"
    ] &&
      window["\x6d\x61\x74\x63\x68\x4d\x65\x64\x69\x61"](
        "\x28\x70\x6f\x69\x6e\x74\x65\x72\x3a\x20\x66\x69\x6e\x65\x29",
      )["matches"] &&
      (c = !0x0),
    c
  );
}
function getUUID() {
  var c;
  return (
    trustAppMobile
      ? (c = device["uuid"])
      : appDesktop
        ? (c =
            _electron["\x6d\x61\x63\x68\x69\x6e\x65"][
              "machineIdSync"
            ]())
        : notnull(storage["getItem"]("tmp-uuid"))
          ? (c = storage["getItem"]("tmp-uuid"))
          : ((c = "tmp-" + uniqid("\x2d")),
            storage["setItem"]("tmp-uuid", c)),
    c
  );
}
function checkAudioFormat(c) {
  c = c || "mp3";
  var d = document["createElement"]("audio");
  return !(
    !d["canPlayType"] ||
    !d["canPlayType"]("audio/" + c + "\x3b")[
      "replace"
    ](/no/, "")
  );
}
function checkSupported() {
  var c = { "\x49\x43\x68\x4c\x67": "Canvas is not supported" };
  var d = !!window["HTMLCanvasElement"],
    f =
      window["\x41\x75\x64\x69\x6f\x43\x6f\x6e\x74\x65\x78\x74"] ||
      window["webkitAudioContext"] ||
      !0x1,
    g =
      "string" ==
      typeof new XMLHttpRequest()[
        "\x72\x65\x73\x70\x6f\x6e\x73\x65\x54\x79\x70\x65"
      ],
    h = !isnull(transitionEnd) && !isnull(animationEnd);
  return (
    (window["AudioContext"] = f),
    d
      ? f
        ? g
          ? h
            ? "\x6f\x6b"
            : "\x43\x53\x53\x33\x20\x69\x73\x20\x6e\x6f\x74\x20\x73\x75\x70\x70\x6f\x72\x74\x65\x64"
          : "XHR is not supported"
        : "Audio API is not supported"
      : c["IChLg"]
  );
}
function checkForMaj(c) {
  var d = {
    "\x68\x78\x67\x6e\x41": function (j, k, l, m, n, p) {
      return j(k, l, m, n, p);
    },
  };
  var f = c || function () {},
    g = setTimeout(f, 0x7d0),
    h = build["\x67\x65\x74\x49\x6e\x66\x6f"]()["version"][
      "substr"
    ](0x0, 0x5);
  hasNetwork && (appDesktop || trustAppMobile)
    ? d["hxgnA"](
        xhr,
        "GET",
        domainOnline +
          "ph2/check-maj.php?os=" +
          (isWin
            ? "win"
            : isOSX
              ? "\x6f\x73\x78"
              : isIOS
                ? "\x69\x6f\x73"
                : isAndroid
                  ? "\x61\x6e\x64"
                  : "web"),
        {},
        function (j) {
          if ((clearTimeout(g), notnull(j["lastversion"]))) {
            var k = parseInt(
                j["lastversion"]
                  ["split"]("\x2e")
                  ["join"](""),
              ),
              l = parseInt(
                h["split"]("\x2e")["join"](
                  "",
                ),
              );
            l < k && (forceMaj = !0x0);
          }
          f();
        },
        function () {
          if ("LDNBt" !== "\x4c\x44\x4e\x42\x74") {
            var k = !modeReplay && !modeRandom && !modeWatch;
            (P["reactiver"](k),
              a["\x72\x65\x69\x6e\x69\x74"](),
              majListPoloDrop());
          } else {
            (clearTimeout(g), f());
          }
        },
      )
    : (clearTimeout(g), f());
}
function openDialogForceMaj() {
  var c = {
    "\x57\x48\x67\x61\x6a": function (f) {
      return f();
    },
    "\x71\x4d\x6c\x68\x41": function (f, g) {
      return f(g);
    },
    "\x4f\x4b\x4c\x50\x55": "pop.majTitle",
  };
  if (!c["WHgaj"](isSafeMode) && forceMaj) {
    var d = !appDesktop;
    (boxDialog["open"](
      STR("pop.majText"),
      c["\x71\x4d\x6c\x68\x41"](STR, c["OKLPU"]),
      [STR("bt.update")],
      [
        function () {
          openURL(build["\x67\x65\x74\x49\x6e\x66\x6f"]()["\x75\x72\x6c"]);
        },
      ],
      d,
      !0x0,
    ),
      saveGA(
        "popup",
        "force_update",
        build["\x67\x65\x74\x49\x6e\x66\x6f"]()[
          "\x76\x65\x72\x73\x69\x6f\x6e"
        ] + " (app version is too old)",
      ));
  }
}
function setPointerEvent() {
  var c = {
    "\x45\x46\x62\x64\x62": "mousedown",
    "\x59\x79\x45\x50\x61": "mousemove",
  };
  isHybridDevice && !isIOS
    ? ((evtClick = "touchstart click"),
      (evtPress = "touchstart mousedown"),
      (evtPressEnd = "touchend mouseup"),
      (evtMove = "touchmove mousemove"))
    : isTouchDevice
      ? ((evtClick = "touchstart"),
        (evtPress = "touchstart"),
        (evtPressEnd = "touchend"),
        (evtMove = "\x74\x6f\x75\x63\x68\x6d\x6f\x76\x65"))
      : ((evtClick = "\x63\x6c\x69\x63\x6b"),
        (evtPress = c["EFbdb"]),
        (evtPressEnd = "mouseup"),
        (evtMove = c["YyEPa"]));
}
function initRightClick() {}
function networkOn() {
  ((hasNetwork = !0x0),
    checkForMaj(openDialogForceMaj),
    gaShouldTrack && !gaAlreadySet && initAnalytics(),
    storage["\x72\x65\x73\x74\x6f\x72\x65\x41\x6c\x6c\x4d\x69\x78"]());
}
function networkOff() {
  hasNetwork = !0x1;
}
function networkState() {
  var c = {
    "\x43\x6a\x66\x58\x4c": function (f, g) {
      return f(g);
    },
  };
  var d = !0x1;
  return (
    notnull(navigator["onLine"])
      ? (d = navigator["\x6f\x6e\x4c\x69\x6e\x65"])
      : c["\x43\x6a\x66\x58\x4c"](
          notnull,
          navigator["\x6e\x65\x74\x77\x6f\x72\x6b"],
        ) &&
        (d = !(
          navigator["network"][
            "\x63\x6f\x6e\x6e\x65\x63\x74\x69\x6f\x6e"
          ]["type"] == Connection["NONE"]
        )),
    d
  );
}
function bugBluetoothLatency() {
  return !0x1;
}
function bugSampleRate() {
  return !0x1;
}
((window["\x64\x65\x76\x69\x63\x65\x50\x69\x78\x65\x6c\x52\x61\x74\x69\x6f"] =
  window["\x64\x65\x76\x69\x63\x65\x50\x69\x78\x65\x6c\x52\x61\x74\x69\x6f"] ||
  0x1),
  functionExist(),
  secureIframe());
var audioPort = "";
function checkAudioRoute() {}
function checkStateAudioContext() {
  notnull(contextAudio) &&
    "\x69\x6e\x74\x65\x72\x72\x75\x70\x74\x65\x64" ==
      contextAudio["\x73\x74\x61\x74\x65"] &&
    (contextAudio["resume"](), rebuildAudioContext());
}
function rebuildAudioContext() {
  var c = contextAudio["createBuffer"](0x1, 0x1, 0xac44),
    d = contextAudio["createBufferSource"]();
  ((d["buffer"] = c),
    d["connect"](
      contextAudio["\x64\x65\x73\x74\x69\x6e\x61\x74\x69\x6f\x6e"],
    ),
    d["start"](0x0),
    d["disconnect"](),
    contextAudio["close"](),
    ((contextAudio = new AudioContext())["onstatechange"] =
      listenStateAudioCtx()));
}
function listenStateAudioCtx() {}
function initSilentMode() {}
function detectSilentMode() {}
var immersiveMode = !0x1;
function launchImmersiveMode() {}
function errorImmersiveMode(c) {}
var phoneModel = {
  "\x6d\x6f\x64\x65\x6c": {
    "\x69\x50\x68\x6f\x6e\x65\x31\x2c\x31": "iPhone",
    "\x69\x50\x68\x6f\x6e\x65\x31\x2c\x32":
      "\x69\x50\x68\x6f\x6e\x65\x20\x33\x47",
    "\x69\x50\x68\x6f\x6e\x65\x32\x2c\x31": "iPhone 3GS",
    "\x69\x50\x68\x6f\x6e\x65\x33\x2c\x31": "iPhone 4",
    "\x69\x50\x68\x6f\x6e\x65\x33\x2c\x32": "iPhone 4 GSM Rev A",
    "\x69\x50\x68\x6f\x6e\x65\x33\x2c\x33": "iPhone 4 CDMA",
    "\x69\x50\x68\x6f\x6e\x65\x34\x2c\x31": "iPhone 4S",
    "\x69\x50\x68\x6f\x6e\x65\x35\x2c\x31": "iPhone 5 (GSM)",
    "\x69\x50\x68\x6f\x6e\x65\x35\x2c\x32": "iPhone 5 (GSM+CDMA)",
    "\x69\x50\x68\x6f\x6e\x65\x35\x2c\x33": "iPhone 5C (GSM)",
    "\x69\x50\x68\x6f\x6e\x65\x35\x2c\x34":
      "\x69\x50\x68\x6f\x6e\x65\x20\x35\x43\x20\x28\x47\x6c\x6f\x62\x61\x6c\x29",
    "\x69\x50\x68\x6f\x6e\x65\x36\x2c\x31": "iPhone 5S (GSM)",
    "\x69\x50\x68\x6f\x6e\x65\x36\x2c\x32":
      "\x69\x50\x68\x6f\x6e\x65\x20\x35\x53\x20\x28\x47\x6c\x6f\x62\x61\x6c\x29",
    "\x69\x50\x68\x6f\x6e\x65\x37\x2c\x31": "iPhone 6 Plus",
    "\x69\x50\x68\x6f\x6e\x65\x37\x2c\x32": "\x69\x50\x68\x6f\x6e\x65\x20\x36",
    "\x69\x50\x68\x6f\x6e\x65\x38\x2c\x31": "iPhone 6s",
    "\x69\x50\x68\x6f\x6e\x65\x38\x2c\x32":
      "\x69\x50\x68\x6f\x6e\x65\x20\x36\x73\x20\x50\x6c\x75\x73",
    "\x69\x50\x68\x6f\x6e\x65\x38\x2c\x34": "iPhone SE (GSM)",
    "\x69\x50\x68\x6f\x6e\x65\x39\x2c\x31": "iPhone 7",
    "\x69\x50\x68\x6f\x6e\x65\x39\x2c\x32": "iPhone 7 Plus",
    "\x69\x50\x68\x6f\x6e\x65\x39\x2c\x33": "iPhone 7",
    "\x69\x50\x68\x6f\x6e\x65\x39\x2c\x34":
      "\x69\x50\x68\x6f\x6e\x65\x20\x37\x20\x50\x6c\x75\x73",
    "\x69\x50\x68\x6f\x6e\x65\x31\x30\x2c\x31": "iPhone 8",
    "\x69\x50\x68\x6f\x6e\x65\x31\x30\x2c\x32": "iPhone 8 Plus",
    "\x69\x50\x68\x6f\x6e\x65\x31\x30\x2c\x33":
      "\x69\x50\x68\x6f\x6e\x65\x20\x58\x20\x47\x6c\x6f\x62\x61\x6c",
    "\x69\x50\x68\x6f\x6e\x65\x31\x30\x2c\x34": "iPhone 8",
    "\x69\x50\x68\x6f\x6e\x65\x31\x30\x2c\x35": "iPhone 8 Plus",
    "\x69\x50\x68\x6f\x6e\x65\x31\x30\x2c\x36":
      "\x69\x50\x68\x6f\x6e\x65\x20\x58\x20\x47\x53\x4d",
    "\x69\x50\x68\x6f\x6e\x65\x31\x31\x2c\x32": "iPhone XS",
    "\x69\x50\x68\x6f\x6e\x65\x31\x31\x2c\x34": "iPhone XS Max",
    "\x69\x50\x68\x6f\x6e\x65\x31\x31\x2c\x36": "iPhone XS Max Global",
    "\x69\x50\x68\x6f\x6e\x65\x31\x31\x2c\x38": "iPhone XR",
    "\x69\x50\x68\x6f\x6e\x65\x31\x32\x2c\x31": "iPhone 11",
    "\x69\x50\x68\x6f\x6e\x65\x31\x32\x2c\x33": "iPhone 11 Pro",
    "\x69\x50\x68\x6f\x6e\x65\x31\x32\x2c\x35": "iPhone 11 Pro Max",
    "\x69\x50\x6f\x64\x31\x2c\x31":
      "\x31\x73\x74\x20\x47\x65\x6e\x20\x69\x50\x6f\x64",
    "\x69\x50\x6f\x64\x32\x2c\x31": "2nd Gen iPod",
    "\x69\x50\x6f\x64\x33\x2c\x31": "3rd Gen iPod",
    "\x69\x50\x6f\x64\x34\x2c\x31": "4th Gen iPod",
    "\x69\x50\x6f\x64\x35\x2c\x31":
      "\x35\x74\x68\x20\x47\x65\x6e\x20\x69\x50\x6f\x64",
    "\x69\x50\x6f\x64\x37\x2c\x31": "6th Gen iPod",
    "\x69\x50\x6f\x64\x39\x2c\x31": "7th Gen iPod",
    "\x69\x50\x61\x64\x31\x2c\x31": "iPad",
    "\x69\x50\x61\x64\x31\x2c\x32": "iPad 3G",
    "\x69\x50\x61\x64\x32\x2c\x31": "2nd Gen iPad",
    "\x69\x50\x61\x64\x32\x2c\x32": "2nd Gen iPad GSM",
    "\x69\x50\x61\x64\x32\x2c\x33": "2nd Gen iPad CDMA",
    "\x69\x50\x61\x64\x32\x2c\x34":
      "\x32\x6e\x64\x20\x47\x65\x6e\x20\x69\x50\x61\x64\x20\x4e\x65\x77\x20\x52\x65\x76\x69\x73\x69\x6f\x6e",
    "\x69\x50\x61\x64\x33\x2c\x31": "3rd Gen iPad",
    "\x69\x50\x61\x64\x33\x2c\x32": "3rd Gen iPad CDMA",
    "\x69\x50\x61\x64\x33\x2c\x33":
      "\x33\x72\x64\x20\x47\x65\x6e\x20\x69\x50\x61\x64\x20\x47\x53\x4d",
    "\x69\x50\x61\x64\x32\x2c\x35": "iPad mini",
    "\x69\x50\x61\x64\x32\x2c\x36": "iPad mini GSM+LTE",
    "\x69\x50\x61\x64\x32\x2c\x37": "iPad mini CDMA+LTE",
    "\x69\x50\x61\x64\x33\x2c\x34": "4th Gen iPad",
    "\x69\x50\x61\x64\x33\x2c\x35": "4th Gen iPad GSM+LTE",
    "\x69\x50\x61\x64\x33\x2c\x36": "4th Gen iPad CDMA+LTE",
    "\x69\x50\x61\x64\x34\x2c\x31": "iPad Air (WiFi)",
    "\x69\x50\x61\x64\x34\x2c\x32": "iPad Air (GSM+CDMA)",
    "\x69\x50\x61\x64\x34\x2c\x33": "1st Gen iPad Air (China)",
    "\x69\x50\x61\x64\x34\x2c\x34": "iPad mini Retina (WiFi)",
    "\x69\x50\x61\x64\x34\x2c\x35": "iPad mini Retina (GSM+CDMA)",
    "\x69\x50\x61\x64\x34\x2c\x36": "iPad mini Retina (China)",
    "\x69\x50\x61\x64\x34\x2c\x37":
      "\x69\x50\x61\x64\x20\x6d\x69\x6e\x69\x20\x33\x20\x28\x57\x69\x46\x69\x29",
    "\x69\x50\x61\x64\x34\x2c\x38": "iPad mini 3 (GSM+CDMA)",
    "\x69\x50\x61\x64\x34\x2c\x39": "iPad Mini 3 (China)",
    "\x69\x50\x61\x64\x35\x2c\x31": "iPad mini 4 (WiFi)",
    "\x69\x50\x61\x64\x35\x2c\x32": "4th Gen iPad mini (WiFi+Cellular)",
    "\x69\x50\x61\x64\x35\x2c\x33": "iPad Air 2 (WiFi)",
    "\x69\x50\x61\x64\x35\x2c\x34": "iPad Air 2 (Cellular)",
    "\x69\x50\x61\x64\x36\x2c\x33":
      "\x69\x50\x61\x64\x20\x50\x72\x6f\x20\x28\x39\x2e\x37\x20\x69\x6e\x63\x68\x2c\x20\x57\x69\x46\x69\x29",
    "\x69\x50\x61\x64\x36\x2c\x34":
      "\x69\x50\x61\x64\x20\x50\x72\x6f\x20\x28\x39\x2e\x37\x20\x69\x6e\x63\x68\x2c\x20\x57\x69\x46\x69\x2b\x4c\x54\x45\x29",
    "\x69\x50\x61\x64\x36\x2c\x37": "iPad Pro (12.9 inch, WiFi)",
    "\x69\x50\x61\x64\x36\x2c\x38": "iPad Pro (12.9 inch, WiFi+LTE)",
    "\x69\x50\x61\x64\x36\x2c\x31\x31": "iPad (2017)",
    "\x69\x50\x61\x64\x36\x2c\x31\x32":
      "\x69\x50\x61\x64\x20\x28\x32\x30\x31\x37\x29",
    "\x69\x50\x61\x64\x37\x2c\x31": "iPad Pro 2nd Gen (WiFi)",
    "\x69\x50\x61\x64\x37\x2c\x32": "iPad Pro 2nd Gen (WiFi+Cellular)",
    "\x69\x50\x61\x64\x37\x2c\x33": "iPad Pro 10.5-inch",
    "\x69\x50\x61\x64\x37\x2c\x34":
      "\x69\x50\x61\x64\x20\x50\x72\x6f\x20\x31\x30\x2e\x35\x2d\x69\x6e\x63\x68",
    "\x69\x50\x61\x64\x37\x2c\x35": "iPad 6th Gen (WiFi)",
    "\x69\x50\x61\x64\x37\x2c\x36": "iPad 6th Gen (WiFi+Cellular)",
    "\x69\x50\x61\x64\x37\x2c\x31\x31": "iPad 7th Gen 10.2-inch (WiFi)",
    "\x69\x50\x61\x64\x37\x2c\x31\x32": "iPad 7th Gen 10.2-inch (WiFi+Cellular)",
    "\x69\x50\x61\x64\x38\x2c\x31": "iPad Pro 3rd Gen (11 inch, WiFi)",
    "\x69\x50\x61\x64\x38\x2c\x32": "iPad Pro 3rd Gen (11 inch, 1TB, WiFi)",
    "\x69\x50\x61\x64\x38\x2c\x33": "iPad Pro 3rd Gen (11 inch, WiFi+Cellular)",
    "\x69\x50\x61\x64\x38\x2c\x34": "iPad Pro 3rd Gen (11 inch, 1TB, WiFi+Cellular)",
    "\x69\x50\x61\x64\x38\x2c\x35":
      "\x69\x50\x61\x64\x20\x50\x72\x6f\x20\x33\x72\x64\x20\x47\x65\x6e\x20\x28\x31\x32\x2e\x39\x20\x69\x6e\x63\x68\x2c\x20\x57\x69\x46\x69\x29",
    "\x69\x50\x61\x64\x38\x2c\x36": "iPad Pro 3rd Gen (12.9 inch, 1TB, WiFi)",
    "\x69\x50\x61\x64\x38\x2c\x37": "iPad Pro 3rd Gen (12.9 inch, WiFi+Cellular)",
    "\x69\x50\x61\x64\x38\x2c\x38":
      "\x69\x50\x61\x64\x20\x50\x72\x6f\x20\x33\x72\x64\x20\x47\x65\x6e\x20\x28\x31\x32\x2e\x39\x20\x69\x6e\x63\x68\x2c\x20\x31\x54\x42\x2c\x20\x57\x69\x46\x69\x2b\x43\x65\x6c\x6c\x75\x6c\x61\x72\x29",
    "\x69\x50\x61\x64\x31\x31\x2c\x31": "iPad mini 5th Gen (WiFi)",
    "\x69\x50\x61\x64\x31\x31\x2c\x32": "iPad mini 5th Gen",
    "\x69\x50\x61\x64\x31\x31\x2c\x33": "iPad Air 3rd Gen (WiFi)",
    "\x69\x50\x61\x64\x31\x31\x2c\x34": "iPad Air 3rd Gen",
  },
  "\x67\x65\x74": function (c) {
    var d = this["model"][c];
    return isnull(d) ? c : d;
  },
};
function getUserInfo() {
  return {
    "\x67\x75\x69\x64":
      storage["getItem"]("user-guid") || "",
    "\x64\x6a\x6e\x61\x6d\x65":
      storage["getItem"](
        "\x75\x73\x65\x72\x2d\x64\x6a\x6e\x61\x6d\x65",
      ) || "",
    "\x6c\x61\x6e\x67":
      storage["getItem"]("user-lang") || "",
  };
}
function setUserInfo(c) {
  (notnull(c["guid"]) &&
    ((user["guid"] = c["\x67\x75\x69\x64"]),
    storage["setItem"](
      "user-guid",
      user["guid"],
    ),
    cloud["save"](
      "user-guid",
      user["guid"],
    )),
    notnull(c["\x64\x6a\x6e\x61\x6d\x65"]) &&
      ((user["djname"] = c["\x64\x6a\x6e\x61\x6d\x65"]),
      storage["setItem"](
        "user-djname",
        user["djname"],
      ),
      cloud["save"](
        "user-djname",
        user["djname"],
      )),
    notnull(c["lang"]) &&
      ((user["lang"] = c["lang"]),
      storage["setItem"](
        "user-lang",
        user["lang"],
      ),
      cloud["\x73\x61\x76\x65"](
        "user-lang",
        user["\x6c\x61\x6e\x67"],
      )),
    (user = getUserInfo()));
}
function getDeviceInfo(j) {
  var q = {
    "\x72\x42\x73\x4a\x7a": "(?)",
    "\x48\x73\x62\x4d\x62": "Mac OS X",
    "\x78\x71\x54\x6a\x4a": "Mac OS",
    "\x43\x41\x64\x47\x42": "iOS",
    "\x57\x43\x47\x43\x72": function (X, Y) {
      return X(Y);
    },
    "\x55\x63\x50\x74\x45": function (X, Y) {
      return X != Y;
    },
    "\x76\x53\x50\x68\x41": function (X, Y) {
      return X(Y);
    },
    "\x45\x62\x62\x44\x73": "iPhone",
    "\x59\x6e\x6b\x42\x46": "Opera",
    "\x48\x72\x4b\x57\x54": function (X, Y) {
      return X != Y;
    },
    "\x6a\x63\x54\x52\x4f": "Trident",
    "\x55\x68\x50\x59\x44": "Firefox",
    "\x63\x78\x75\x55\x67": function (X) {
      return X();
    },
  };
  var w,
    y,
    z,
    A =
      navigator["userAgent"] ||
      navigator["vendor"] ||
      window["\x6f\x70\x65\x72\x61"],
    B = A["\x74\x6f\x4c\x6f\x77\x65\x72\x43\x61\x73\x65"](),
    E = q["\x72\x42\x73\x4a\x7a"];
  /(fban|fbios|fbav|fbbv|fbid)/["test"](B)
    ? (E = "\x46\x61\x63\x65\x62\x6f\x6f\x6b")
    : /(twitter)/["\x74\x65\x73\x74"](B) && (E = "Twitter");
  var F = "(?)";
  /(windows|win16)/["test"](B)
    ? (F = "Windows")
    : /(android)/["test"](B)
      ? (F = "Android")
      : /(iphone|ipad|ipod)/["test"](B)
        ? (F = "iOS")
        : /(mac os x)/["\x74\x65\x73\x74"](B)
          ? (F = q["HsbMb"])
          : /(macppc|macintel|mac_powerpc|macintosh)/["\x74\x65\x73\x74"](B) &&
            (F = q["xqTjJ"]);
  var G = "(?)";
  /(windows phone|windows phone)/["\x74\x65\x73\x74"](B)
    ? (G = "Windows phone")
    : /(windows|win16)/["test"](B)
      ? (G = "\x50\x43")
      : /(android)/["test"](B)
        ? (G = "Android")
        : /(ipad)/["test"](B)
          ? (G = "iPad")
          : /(iphone)/["test"](B)
            ? (G = "\x69\x50\x68\x6f\x6e\x65")
            : /(ipod)/["\x74\x65\x73\x74"](B)
              ? (G = "iPod")
              : /(mac)/["test"](B) &&
                (G = "Mac");
  var H = "(?)";
  trustAppMobile
    ? (H = device["version"])
    : "Windows" == F
      ? /(windows 10.0|windows nt 10.0)/["\x74\x65\x73\x74"](B)
        ? (H = "\x31\x30")
        : /(windows 8.1|windows nt 6.3)/["test"](B)
          ? (H = "8.1")
          : /(windows 8|windows nt 6.2)/["test"](B)
            ? (H = "\x38")
            : /(windows 7|windows nt 6.1)/["test"](B)
              ? (H = "\x37")
              : /(windows nt 6.0)/["test"](B)
                ? (H = "Vista")
                : /(windows nt 5.2)/["test"](B)
                  ? (H = "Server 2003")
                  : /(windows nt 5.1|windows xp)/["test"](B)
                    ? (H = "\x58\x50")
                    : /(windows nt 5.0|windows 2000)/[
                          "test"
                        ](B)
                      ? (H = "2000")
                      : /(win 9x 4.90|windows me)/["test"](B)
                        ? (H = "\x4d\x45")
                        : /(windows 98|win98)/["test"](B)
                          ? (H = "\x39\x38")
                          : /(windows 95|win95|windows_95)/[
                                "test"
                              ](B)
                            ? (H = "\x39\x35")
                            : /(windows nt 4.0|winnt4.0|winnt|windows nt)/[
                                  "test"
                                ](B)
                              ? (H = "NT 4.0")
                              : /(windows ce)/["\x74\x65\x73\x74"](B)
                                ? (H = "\x43\x45")
                                : /(win16)/["\x74\x65\x73\x74"](B) &&
                                  (H = "3.11")
      : "Android" == F
        ? ((w = "Android"),
          (y = A["\x74\x6f\x4c\x6f\x77\x65\x72\x43\x61\x73\x65"]()[
            "indexOf"
          ](w["toLowerCase"]())),
          (z = parseFloat(
            A["slice"](
              y + w["\x6c\x65\x6e\x67\x74\x68"],
              y + w["length"] + 0x6,
            ),
          )),
          (H = isNaN(z) ? H : z))
        : q["CAdGB"] == F
          ? ((w = "\x4f\x53"),
            (y = A["toLowerCase"]()["indexOf"](
              w["toLowerCase"](),
            )),
            (z = A["\x73\x6c\x69\x63\x65"](
              y + w["length"],
              y + w["length"] + 0x6,
            )),
            (z = q["WCGCr"](
              parseFloat,
              z["replace"]("\x5f", "\x2e"),
            )),
            (H = isNaN(z) ? H : z))
          : q["UcPtE"](
              -0x1,
              F["indexOf"]("Mac OS"),
            ) &&
            ((w =
              -0x1 != F["indexOf"](q["HsbMb"])
                ? "Mac OS X"
                : "\x4d\x61\x63\x20\x4f\x53"),
            (y = A["toLowerCase"]()["\x69\x6e\x64\x65\x78\x4f\x66"](
              w["toLowerCase"](),
            )),
            (z = A["slice"](
              y + w["\x6c\x65\x6e\x67\x74\x68"],
              y + w["length"] + 0x6,
            )),
            (z = q["vSPhA"](
              parseFloat,
              z["replace"]("\x5f", "\x2e"),
            )),
            (H = isNaN(z) ? H : z));
  var I = 0x0;
  if (q["CAdGB"] == F && q["\x45\x62\x62\x44\x73"] == G) {
    var J = window["\x73\x63\x72\x65\x65\x6e"]["width"],
      K = window["\x73\x63\x72\x65\x65\x6e"]["height"];
    ((I = 0x0),
      0x140 == J && 0x1e0 == K && (I = 0x4),
      0x140 == J && 0x238 == K && (I = 0x5),
      0x177 == J && 0x29b == K && (I = 0x6),
      0x19e == J && 0x2e0 == K && (I = 0x6),
      0x177 == J && 0x32c == K && (I = 0xa),
      0x19e == J && 0x380 == K && (I = 0xa));
  }
  var L = "";
  ((L =
    "mac os x" ==
    F["\x74\x6f\x4c\x6f\x77\x65\x72\x43\x61\x73\x65"]()
      ? "\x6f\x73\x78"
      : L),
    (L =
      "windows" == F["toLowerCase"]()
        ? "win"
        : L),
    (L =
      "android" == F["toLowerCase"]()
        ? "and"
        : L),
    (L =
      "ios" == F["toLowerCase"]()
        ? "ios"
        : L));
  navigator["appVersion"];
  var M,
    N,
    O,
    Q = navigator["appName"],
    R = "" + parseFloat(navigator["appVersion"]),
    S = parseInt(navigator["appVersion"], 0xa);
  (-0x1 != (N = A["\x69\x6e\x64\x65\x78\x4f\x66"]("OPR/"))
    ? ((Q = "\x4f\x70\x65\x72\x61"), (R = A["substring"](N + 0x4)))
    : -0x1 != (N = A["indexOf"](q["YnkBF"]))
      ? ((Q = "Opera"),
        (R = A["substring"](N + 0x6)),
        -0x1 != (N = A["indexOf"]("Version")) &&
          (R = A["substring"](N + 0x8)))
      : -0x1 !=
          (N = A["\x69\x6e\x64\x65\x78\x4f\x66"]("Edge"))
        ? ((Q = "\x4d\x69\x63\x72\x6f\x73\x6f\x66\x74\x20\x45\x64\x67\x65"),
          (R = A["\x73\x75\x62\x73\x74\x72\x69\x6e\x67"](N + 0x5)))
        : q["\x48\x72\x4b\x57\x54"](
              -0x1,
              (N = A["\x69\x6e\x64\x65\x78\x4f\x66"]("\x4d\x53\x49\x45")),
            )
          ? ((Q = "Microsoft Internet Explorer"),
            (R = A["substring"](N + 0x5)))
          : -0x1 !=
              (N = A["\x69\x6e\x64\x65\x78\x4f\x66"](
                q["jcTRO"],
              ))
            ? ((Q = "Microsoft Internet Explorer"),
              -0x1 != (N = A["\x69\x6e\x64\x65\x78\x4f\x66"]("\x72\x76\x3a")) &&
                (R = A["substring"](N + 0x3)))
            : -0x1 !=
                  (N = A["\x69\x6e\x64\x65\x78\x4f\x66"](
                    "CriOS",
                  )) && /iphone|ipod|ipad/i["test"](A)
              ? ((Q = "Google Chrome for IOS"),
                (R = A["substring"](N + 0x6)))
              : -0x1 !=
                  (N = A["indexOf"]("Chrome"))
                ? ((Q = "Google Chrome"),
                  (R = A["\x73\x75\x62\x73\x74\x72\x69\x6e\x67"](N + 0x7)))
                : -0x1 !=
                    (N = A["indexOf"](
                      "\x53\x61\x66\x61\x72\x69",
                    ))
                  ? ((Q = "Safari"),
                    (R = A["substring"](N + 0x7)),
                    q["HrKWT"](
                      -0x1,
                      (N = A["indexOf"](
                        "Version",
                      )),
                    ) && (R = A["substring"](N + 0x8)))
                  : -0x1 !=
                      (N = A["indexOf"](
                        q["UhPYD"],
                      ))
                    ? ((Q = "Mozilla Firefox"),
                      (R = A["substring"](N + 0x8)))
                    : (M = A["lastIndexOf"]("\x20") + 0x1) <
                        (N =
                          A["\x6c\x61\x73\x74\x49\x6e\x64\x65\x78\x4f\x66"](
                            "\x2f",
                          )) &&
                      ((Q = A["\x73\x75\x62\x73\x74\x72\x69\x6e\x67"](M, N)),
                      (R = A["substring"](N + 0x1)),
                      Q["toLowerCase"]() ==
                        Q["toUpperCase"]() &&
                        (Q = navigator["appName"])),
    -0x1 != (O = R["\x69\x6e\x64\x65\x78\x4f\x66"]("\x3b")) &&
      (R = R["substring"](0x0, O)),
    -0x1 != (O = R["indexOf"]("\x20")) &&
      (R = R["\x73\x75\x62\x73\x74\x72\x69\x6e\x67"](0x0, O)),
    (S = parseInt("" + R, 0xa)),
    isNaN(S) &&
      ((R = "" + parseFloat(navigator["appVersion"])),
      (S = parseInt(
        navigator["\x61\x70\x70\x56\x65\x72\x73\x69\x6f\x6e"],
        0xa,
      ))));
  var T = q["cxuUg"](getUUID),
    U = notnull(navigator["language"])
      ? navigator["language"]
      : "",
    V = {
      "\x6f\x73\x4e\x61\x6d\x65": F,
      "\x6f\x73\x54\x69\x6e\x79": L,
      "\x6f\x73\x56\x65\x72\x73\x69\x6f\x6e": H["toString"](),
      "\x64\x65\x76\x69\x63\x65\x4d\x6f\x64\x65\x6c": G,
      "\x64\x65\x76\x69\x63\x65\x4e\x75\x6d\x62\x65\x72": I,
      "\x62\x72\x6f\x77\x73\x65\x72\x4e\x61\x6d\x65": Q,
      "\x62\x72\x6f\x77\x73\x65\x72\x56\x65\x72\x73\x69\x6f\x6e": S,
      "\x62\x72\x6f\x77\x73\x65\x72\x46\x75\x6c\x6c\x56\x65\x72\x73\x69\x6f\x6e":
        R,
      "\x62\x72\x6f\x77\x73\x65\x72\x41\x70\x70\x4e\x61\x6d\x65":
        navigator["appName"],
      "\x62\x72\x6f\x77\x73\x65\x72\x55\x73\x65\x72\x41\x67\x65\x6e\x74":
        navigator["userAgent"],
      "\x6c\x61\x6e\x67\x75\x61\x67\x65": U,
      "\x77\x65\x62\x76\x69\x65\x77\x45\x6d\x62\x65\x64": E,
      "\x75\x75\x69\x64": T,
    };
  if (!0x0 === j)
    for (var W in V)
      "string" == typeof V[W] &&
        (V[W] = V[W]["toLowerCase"]());
  return V;
}
function checkiPad() {
  var c = {
    "\x4e\x41\x47\x49\x4e": function (d, e) {
      return d(e);
    },
  };
  return (
    !!isIOS &&
    (trustAppMobile && c["NAGIN"](notnull, device)
      ? -0x1 !=
        device["model"]
          ["\x74\x6f\x4c\x6f\x77\x65\x72\x43\x61\x73\x65"]()
          ["\x69\x6e\x64\x65\x78\x4f\x66"]("\x69\x70\x61\x64")
      : -0x1 !=
        machine["\x64\x65\x76\x69\x63\x65\x4d\x6f\x64\x65\x6c"]
          ["\x74\x6f\x4c\x6f\x77\x65\x72\x43\x61\x73\x65"]()
          ["\x69\x6e\x64\x65\x78\x4f\x66"]("\x69\x70\x61\x64"))
  );
}
function checkiPadPro() {
  var c = {
    "\x67\x73\x54\x69\x42": function (d, e) {
      return d == e;
    },
  };
  return (
    !!isIOS &&
    (trustAppMobile && notnull(device)
      ? -0x1 !=
        phoneModel["get"](device["\x6d\x6f\x64\x65\x6c"])
          ["toLowerCase"]()
          ["\x69\x6e\x64\x65\x78\x4f\x66"]("ipad pro")
      : window["devicePixelRatio"] > 0x1 &&
        c["gsTiB"](0x556, screenW) &&
        0x400 == screenH)
  );
}
function checkiPadProBig() {
  var c = {
    "\x66\x63\x4b\x67\x79": function (d, e) {
      return d != e;
    },
    "\x4e\x72\x76\x62\x75": "9.7",
  };
  return (
    !!isIOS &&
    (trustAppMobile && notnull(device)
      ? c["fcKgy"](
          -0x1,
          phoneModel["\x67\x65\x74"](device["model"])
            ["toLowerCase"]()
            ["indexOf"]("\x69\x70\x61\x64\x20\x70\x72\x6f"),
        ) &&
        -0x1 ==
          phoneModel["get"](device["model"])
            ["toLowerCase"]()
            ["\x69\x6e\x64\x65\x78\x4f\x66"](c["Nrvbu"])
      : window["devicePixelRatio"] > 0x1 &&
        0x556 == screenW &&
        0x400 == screenH)
  );
}
function checkiPadMini() {
  return (
    !!(isIOS && trustAppMobile && notnull(device)) &&
    -0x1 !=
      phoneModel["get"](device["model"])
        ["toLowerCase"]()
        ["indexOf"]("ipad mini")
  );
}
function checkiPhoneX() {
  var c = {
    "\x54\x51\x6a\x6b\x45": function (d, e) {
      return d == e;
    },
  };
  return (
    !!isIOS &&
    (trustAppMobile && notnull(device)
      ? -0x1 !=
        phoneModel["get"](device["model"])
          ["\x74\x6f\x4c\x6f\x77\x65\x72\x43\x61\x73\x65"]()
          ["\x69\x6e\x64\x65\x78\x4f\x66"]("iphone x")
      : 0x3 == window["devicePixelRatio"] &&
        ((c["TQjkE"](0x32c, screenW) && 0x177 == screenH) ||
          (0x380 == screenW && 0x19e == screenH)))
  );
}
function checkiPhone4s() {
  var c = {
    "\x59\x5a\x41\x7a\x72": function (d, e) {
      return d == e;
    },
  };
  return (
    !!isIOS &&
    (trustAppMobile && notnull(device)
      ? -0x1 !=
        phoneModel["get"](device["model"])
          ["toLowerCase"]()
          ["indexOf"]("iphone 4s")
      : 0x2 == window["devicePixelRatio"] &&
        0x1e0 == screenW &&
        c["\x59\x5a\x41\x7a\x72"](0x140, screenH))
  );
}
function iPhone6sAndMore() {
  var c = device["model"]
    ["toLowerCase"]()
    ["split"]("\x2c")[0x0];
  return (
    Number(c["\x73\x6c\x69\x63\x65"](0x6, c["length"])) >= 0x8
  );
}
function initRulesCSS() {
  var c = {
    "\x47\x66\x76\x58\x42": function (h, i) {
      return h(i);
    },
  };
  var d = "";
  ((d +=
    "#sp-select .icon .img { background-image: url(\"" +
    c["GfvXB"](assetName, "img/switch-bt.png") +
    "\"); }"),
    (d +=
      "#sp-select .icon .txt { background-image: url(\"" +
      assetName("img/switch-bt.png") +
      "\"); }"),
    pageApp &&
      (d +=
        "\n\t\t\t:root {\n\t\t\t\t--colBck : " +
        app["colBck"] +
        ";\n\t\t\t\t--col0 : " +
        app["col0"] +
        ";\n\t\t\t\t--col1 : " +
        app["col1"] +
        ";\n\t\t\t\t--col2 : " +
        app["col2"] +
        ";\n\t\t\t\t--col3 : " +
        app["col3"] +
        ";\n\t\t\t\t--col4 : " +
        app["col4"] +
        ";\n\t\t\t}\n\n\t\t\t#game { \n\t\t\t\tbackground-image: url('" +
        assetName(app["folder"] + "img/game-bck.jpg") +
        "');\n\t\t\t}\n\t\t\t"));
  var f =
      document["head"] ||
      document["getElementsByTagName"]("head")[0x0],
    g = document["createElement"](
      "style",
    );
  (f["appendChild"](g),
    (g["type"] = "text/css"),
    g["appendChild"](document["createTextNode"](d)));
}
function BoxDialog(c) {
  var d = {
    "xtTGn": function (k, l) {
      return k + l;
    },
    "uIwRp": "show",
    "NehOR": function (k, l, m) {
      return k(l, m);
    },
    "eopMN": "data-name",
    "XHeHf": function (k, l) {
      return k(l);
    },
    "wQEjY": "animateFadeOut",
    "oJWmn": ".bac",
  };
  var f = this,
    g = $(c);
  function h(k) {
    (k["preventDefault"](),
      stopProp(k),
      $(k["target"])["addClass"](
        "active",
      ));
    var l = !0x0;
    (void 0x0 !== k["data"]["func"] &&
      (k["data"]["func"] === j && (l = !0x1),
      k["data"]["func"]()),
      l && j());
  }
  function j() {
    f["neverClose"] || f["close"]();
  }
  return (
    (this["$div"] = g),
    (this["$bck"] = g["find"](
      d["oJWmn"],
    )),
    (this["$scale"] = g["find"](
      ".scale",
    )),
    (this["$box"] = g["find"](
      ".box",
    )),
    (this["$pop"] = g["find"](
      ".pop",
    )),
    (this["$pop"]["$title"] = g[
      "find"
    ](".title")),
    (this["$pop"]["$text"] = g[
      "find"
    ](".text")),
    (this["$pop"]["$content"] = g[
      "find"
    ](".content")),
    (this["opened"] = !0x1),
    (this["neverClose"] = !0x1),
    (this["isOpen"] = function () {
      return f["opened"];
    }),
    (this["open"] = function (k, m, q, v, w, x, y) {
      (f["isOpen"]() &&
        (removeInArray(
          "popup-dialog",
          focusHistory,
        ),
        deleteFocus(),
        f["killall"]()),
        g["on"](evtPress, stopProp),
        (f["opened"] = !0x0),
        (f["neverClose"] = !isnull(x) && x),
        (k = isnull(k) ? "Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod" : k),
        (m = isnull(m) ? "Info" : m),
        (q = isnull(q) ? ["Close"] : q),
        (v = isnull(v) ? [j] : v),
        (w = !isnull(w) && w),
        notnull(y) &&
          g["attr"](
            "data-name",
            y,
          ),
        g["addClass"]("show"),
        f["clean"](),
        f["$pop"]["$title"][
          "html"
        ](m),
        f["$pop"]["$text"][
          "html"
        ](k));
      for (var z = 0x0, A = q["length"]; z < A; z++) {
        v[z];
        var B = q[z];
        (f["$pop"]["$content"][
          "append"
        ](
          d["xtTGn"](
            "<div class=\"bt-mini light\" id=\"bt-mini" +
              z +
              "\"><div class=\"txt\">",
            B,
          ) +
            "</div><div class=\"hitzone\"></div></div>",
        ),
          f["$pop"]["$content"]
            ["find"]("#bt-mini" + z)
            ["off"]()
            ["on"](evtClick, { "func": v[z] }, h));
      }
      (w &&
        g["css"]({
          "z-index": "9999",
        }),
        f["fadeInBck"](),
        f["$box"]
          ["removeClass"](
            "open close",
          )
          ["addClass"]("open"),
        createFocus("popup-dialog"));
    }),
    (this["close"] = function (k) {
      (notnull(k) &&
        k["preventDefault"](),
        f["fadeOutBck"](),
        f["$box"]
          ["removeClass"]("open close")
          ["addClass"]("close")
          ["one"](animationEnd, function (l) {
            ($(l["target"])[
              "removeClass"
            ]("close"),
              g["removeClass"](d["uIwRp"]),
              g["removeAttr"]("data-name"),
              g["off"](),
              f["clean"](),
              (f["opened"] = !0x1));
          }));
    }),
    (this["killall"] = function () {
      (d["NehOR"](
        removeInArray,
        "popup-dialog",
        focusHistory,
      ),
        g["off"](),
        g["removeAttr"](d["eopMN"]),
        g["removeClass"]("show"),
        f["clean"](),
        f["$box"]["removeClass"](
          "open close",
        ),
        d["XHeHf"](
          resetAnimationCSS,
          f["$box"][0x0],
        ),
        f["$bck"]["removeClass"](
          "animateFadeIn animateFadeOut",
        ),
        resetAnimationCSS(f["$bck"][0x0]),
        (f["opened"] = !0x1));
    }),
    (this["fadeInBck"] = function (k) {
      (k
        ? f["$bck"]["addClass"](
            "mini",
          )
        : f["$bck"]["removeClass"](
            "mini",
          ),
        f["$bck"]["addClass"](
          "animateFadeIn",
        ));
    }),
    (this["fadeOutBck"] = function () {
      f["$bck"]
        ["addClass"](d["wQEjY"])
        ["one"](animationEnd, function (k) {
          ($(k["target"])["removeClass"](
            "animateFadeIn animateFadeOut",
          ),
            d["NehOR"](
              removeInArray,
              "popup-dialog",
              focusHistory,
            ),
            createFocus(
              focusHistory[focusHistory["length"] - 0x1],
            ));
        });
    }),
    (this["clean"] = function () {
      (f["$pop"]["$content"]
        ["find"](".bt-mini")
        ["off"](),
        f["$pop"]["$content"][
          "empty"
        ](),
        f["$pop"]["$title"][
          "empty"
        ](),
        f["$pop"]["$text"][
          "empty"
        ]());
    }),
    this
  );
}
function Popup(g) {
  var h = {
    "QVqBs": function (E, F) {
      return E(F);
    },
    "OOaUo": "show",
    "GOfmX": function (E, F) {
      return E == F;
    },
    "vQzyl": function (E, F) {
      return E(F);
    },
    "jRWNT": "animateFadeOut",
    "gkxPr": function (E, F) {
      return E !== F;
    },
    "Vwvbs": function (E, F) {
      return E * F;
    },
    "eFaWJ": ".bac",
  };
  var j,
    k = this,
    m = $(g),
    q = m["find"](h["eFaWJ"]),
    v = m["find"](".box"),
    w = m["find"]("span.icon"),
    x = m["find"](
      ".container",
    ),
    y =
      m["find"](
        ".box-tab .tab",
      )["length"] > 0x0,
    z = !0x0,
    A = !0x0;
  function B() {
    ((z = !0x0),
      q["removeClass"](
        "animateFadeIn animateFadeOut",
      ),
      k["closeComplete"]());
  }
  function C(E) {
    ((A = !0x0),
      v["removeClass"](
        "slideUp slideDown",
      )["get"](0x0)["offsetHeight"],
      j["onBoxCloseEnd"](),
      k["closeComplete"](),
      tryfunc(E));
  }
  function D(E) {
    (notnull(k["onCloseTab"]) && k["onCloseTab"](),
      m["find"](".tab.active")[
        "removeClass"
      ]("active"),
      m["find"](
        ".pop.active",
      )["removeClass"](
        "active",
      ));
    var F = h["QVqBs"]($, this),
      G = m["find"](
        ".pop#" +
          F["attr"]("id")[
            "replace"
          ]("tab-", "pop-"),
      );
    (F["addClass"]("active"),
      G["addClass"]("active"),
      createFocus(G["attr"]("id")));
  }
  return (
    (this["$popup"] = m),
    (this["$icon"] = w),
    (this["objCustom"] = j),
    (this["open"] = function (E) {
      (notnull(j) && E["name"] == j["name"]) ||
        (m["hasClass"]("show") ||
          m["addClass"](h["OOaUo"]),
        q["hasClass"]("animateFadeIn") ||
          k["showBck"](),
        v["hasClass"]("slideUp")
          ? k["hideBox"](function () {
              k["open"](E);
            })
          : (k["custom"](E), k["showBox"]()));
    }),
    (this["close"] = function (E) {
      (k["hideBck"](E), k["hideBox"](null, E));
    }),
    (this["closeComplete"] = function () {
      z &&
        A &&
        (k["reinit"](),
        tryfunc(j["onCloseComplete"]),
        (j = null));
    }),
    (this["reinit"] = function () {
      (j["static"] || x["empty"](),
        m["removeClass"]("show mini middle info action action-back no-action"),
        m["removeAttr"]("data-name"),
        q["removeClass"](
          "animateFadeIn animateFadeOut",
        ),
        v["removeClass"]("slideUp slideDown")[
          "get"
        ](0x0)["offsetHeight"]);
    }),
    (this["custom"] = function (E) {
      ((j = {
        "static": E["static"] || !0x1,
        "bodyclose":
          E["bodyclose"] || !0x1,
        "bckclose":
          E["bckclose"] || !0x1,
        "name": E["name"] || "no-name",
        "icntype": E["icntype"] || "",
        "bcksize": E["bcksize"] || "",
        "content": E["content"] || "",
        "onBoxOpenStart":
          E["onBoxOpenStart"] || nada,
        "onBoxOpenEnd":
          E["onBoxOpenEnd"] || nada,
        "onBoxCloseStart":
          E["onBoxCloseStart"] || nada,
        "onBoxCloseEnd":
          E["onBoxCloseEnd"] || nada,
        "onCloseComplete":
          E["onCloseComplete"] || nada,
      }),
        m["removeClass"](
          "mini middle info action action-back no-action",
        ),
        m["addClass"](j["bcksize"]),
        m["attr"](
          "data-name",
          j["name"],
        ),
        "" != j["icntype"] &&
          (m["addClass"](j["icntype"]),
          w["find"]("svg use")["attr"](
            "xlink:href",
            "#ic-" +
              (h["GOfmX"](
                "action",
                j["icntype"],
              )
                ? "close"
                : "action-back" ==
                    j["icntype"]
                  ? "navl"
                  : "info"),
          )),
        j["static"] ||
          x["html"](j["content"]));
    }),
    (this["refresh"] = function () {
      h["vQzyl"](notnull, j) &&
        notnull(j["content"]) &&
        x["html"](j["content"]);
    }),
    (this["showBck"] = function () {
      ((z = !0x1),
        q["addClass"]("animateFadeIn")[
          "one"
        ](animationEnd, function () {}));
    }),
    (this["hideBck"] = function (E) {
      !0x0 === E
        ? B()
        : q["addClass"](h["jRWNT"])[
            "one"
          ](animationEnd, function () {
            B();
          });
    }),
    (this["showBox"] = function () {
      if ("mcJRz" === "lCTCL") {
        B = g;
      } else {
        ((A = !0x1),
          j["onBoxOpenStart"](),
          y &&
            (m["find"](".box-tab .tab")
              ["first"]()
              ["trigger"](
                evtClick["split"](" ")[0x0],
              ),
            deleteFocus()),
          v["addClass"]("slideUp")[
            "one"
          ](animationEnd, function () {
            (j["bodyclose"] &&
              $body["on"](
                evtClick,
                k["clickBck"],
              ),
              j["bckclose"] &&
                q["on"](evtClick, k["close"]),
              j["onBoxOpenEnd"]());
          }));
      }
    }),
    (this["hideBox"] = function (E, F) {
      (j["bodyclose"] &&
        $body["off"](
          evtClick,
          k["clickBck"],
        ),
        j["bckclose"] &&
          q["off"](evtClick, k["close"]),
        j["onBoxCloseStart"](),
        !0x0 === F
          ? C(E)
          : v["addClass"]("slideDown")[
              "one"
            ](animationEnd, function () {
              if (
                h["gkxPr"](
                  "CgGTG",
                  "CgGTG",
                )
              ) {
                return k;
              } else {
                C(E);
              }
            }));
    }),
    (this["clickBck"] = function (E) {
      if (
        (E["preventDefault"](),
        $(E["target"])["closest"](
          g + " .box",
        )["length"] > 0x0)
      );
      else if (y) {
        var F = notnull(
          (E = ~E["type"]["indexOf"](
            "touch",
          )
            ? E["originalEvent"]
            : E)["targetTouches"],
        )
          ? E["targetTouches"][0x0]
          : E;
        Math["round"](F["pageY"]) >
          h["Vwvbs"](0x64, stageScale) &&
          k["close"]();
      } else k["close"]();
    }),
    (this["isOpen"] = function () {
      return m["hasClass"](
        h["OOaUo"],
      );
    }),
    (this["getName"] = function () {
      return notnull(j) && notnull(j["name"])
        ? j["name"]
        : "";
    }),
    y &&
      m["find"](
        ".box-tab .tab",
      )["each"](function (E) {
        h["vQzyl"]($, this)["on"](evtClick, D);
      }),
    this
  );
}
function checkIfPopupOpen() {
  notnull(boxPopup) &&
    boxPopup["isOpen"]() &&
    boxPopup["close"](!0x0);
}
function boxInfoCustom() {
  var c = {
    "zSCxJ": "touch",
    "tkedy": function (g, h) {
      return g * h;
    },
    "llJAq": function (g, h) {
      return g + h;
    },
    "ytqeo": "#pop-tuto .bt",
  };
  var d = Math["floor"]((0x3 * screenW) / templateW);
  d = d < 0x0 ? 0x1 : d;
  var f = boxInfo["$popup"]["find"](
    "#pop-tuto .slideshow",
  );
  return (
    (f["$box"] = boxInfo["$popup"][
      "find"
    ]("#pop-tuto .slideshow .img-box")),
    (f["$btL"] = boxInfo["$popup"]
      ["find"](c["ytqeo"])
      ["first"]()),
    (f["$btR"] = boxInfo["$popup"]
      ["find"]("#pop-tuto .bt")
      ["last"]()),
    (f["init"] = function () {
      var g = { "JLEbt": "right" };
      var h = this,
        j = 0x0,
        k = 0x0,
        l = 0x0,
        m = 0x0,
        p = this["find"](".overflow-box")[
          "width"
        ](),
        q = this["find"]("img")[
          "length"
        ];
      ((this["onPress"] = function (r) {
        if ("dNOKp" !== "dNOKp") {
          focusPos =
            focusPos > focusList["length"] - 0x1
              ? focusList["length"] - 0x1
              : focusPos;
          var x = $visibleScroll["find"](
            ".line.focused",
          )["index"]();
          x > 0x0 &&
            $visibleScroll[0x0]["scroll"]({
              "top": 0x74 * x,
              "left": 0x0,
              "behavior": "smooth",
            });
        } else {
          ($body["off"](
            evtPressEnd,
            h["onRelease"],
          ),
            h["$box"]["off"](
              evtMove,
              h["onMove"],
            ),
            (r = ~r["type"]["indexOf"](
              c["zSCxJ"],
            )
              ? r["originalEvent"]
              : r)[
              "preventDefault"
            ]());
          var v = notnull(r["targetTouches"])
            ? r["targetTouches"][0x0]
            : r;
          ((j = v["pageX"]),
            h["$box"]["on"](
              evtMove,
              h["onMove"],
            ),
            $body["on"](
              evtPressEnd,
              h["onRelease"],
            ));
        }
      }),
        (this["onMove"] = function (r) {
          if ("qmSTp" !== "nFGwg") {
            (r["preventDefault"](),
              (r = ~r["type"]["indexOf"](
                "touch",
              )
                ? r["originalEvent"]
                : r)["preventDefault"]());
            var v = notnull(r["targetTouches"])
              ? r["targetTouches"][0x0]
              : r;
            ((k =
              -0x1 *
              Math["round"](j - v["pageX"])),
              h["$box"]["css"]({
                "transform":
                  "translateX(" +
                  (m + (1.6 * k) / d) +
                  "px)",
              }));
          } else {
            return Math["floor"](
              new Date()["valueOf"]() *
                Math["random"](),
            );
          }
        }),
        (this["onRelease"] = function (r) {
          (r["preventDefault"](),
            $body["off"](
              evtPressEnd,
              h["onRelease"],
            ),
            h["$box"]["off"](
              evtMove,
              h["onMove"],
            ),
            k < -0x64
              ? l != q - 0x1
                ? h["slide"]("left")
                : h["slide"]()
              : k > 0x64 && 0x0 !== l
                ? h["slide"]("right")
                : h["slide"](),
            (j = 0x0),
            (k = 0x0));
        }),
        (this["slide"] = function (r) {
          var v = {
            "oLrtm": function (w, z) {
              return w + z;
            },
            "CERLG": function (w, x) {
              return w(x);
            },
          };
          if ("FnBFB" !== "OkpLv") {
            ($body["off"](evtPressEnd, h["onRelease"]),
              h["$box"]["off"](
                evtMove,
                h["onMove"],
              ),
              h["$box"]["addClass"](
                "slide",
              ),
              "left" === r
                ? l++
                : "right" === r && l--,
              (m = c["tkedy"](-p, l)),
              h["$box"]["css"]({
                "transform":
                  c["llJAq"](
                    "translateX(",
                    String(m),
                  ) + "px)",
              }));
          } else {
            ($body["off"](
              evtPressEnd,
              h["onRelease"],
            ),
              h["$box"]["off"](
                evtMove,
                h["onMove"],
              ),
              h["$box"]["addClass"](
                "slide",
              ),
              "left" === r
                ? l++
                : "right" === r && l--,
              (m = -p * l),
              h["$box"]["css"]({
                "transform": v[
                  "oLrtm"
                ](
                  "translateX(" +
                    v["CERLG"](String, m),
                  "px)",
                ),
              }));
          }
        }),
        (this["clickLeft"] = function (r) {
          (r["preventDefault"](),
            0x0 !== l && h["slide"](g["JLEbt"]));
        }),
        (this["clickRight"] = function (r) {
          (r["preventDefault"](),
            l != q - 0x1 &&
              h["slide"]("left"));
        }),
        (this["reinit"] = function () {
          l > 0x0 && ((j = k = l = m = 0x0), h["slide"]());
        }),
        h["$box"]["on"](
          evtPress,
          h["onPress"],
        ),
        this["$btL"]["on"](
          evtClick,
          this["clickLeft"],
        ),
        this["$btR"]["on"](
          evtClick,
          this["clickRight"],
        ));
    }),
    f["init"](),
    f
  );
}
function initPopupIndexApp() {
  var c = {
    "STHfX": function (d, e) {
      return d(e);
    },
    "WAnmZ": "WAmTS",
    "vaqQI": function (d, e) {
      return d(e);
    },
    "qxjUj": "#pop-follow .bt.tumblr",
    "SHkpq": function (d, e) {
      return d(e);
    },
  };
  (((boxInfo = new Popup(
    ".box-popup#pop-info",
  ))["$slide"] = boxInfoCustom()),
    (boxInfo["onCloseTab"] =
      boxInfo["$slide"]["reinit"]),
    (boxParam = new Popup(".box-popup#pop-param")),
    c["vaqQI"]($, "#pop-language .box-lang .bt-mini")["on"](
      evtClick,
      function (d) {
        (d["preventDefault"](),
          preventAction(function () {
            clickBtLang(d);
          }));
      },
    ),
    $("#pop-follow .bt.facebook")["on"](
      "click",
      function (d) {
        (d["preventDefault"](), redirectTo("facebook"));
      },
    ),
    $("#pop-follow .bt.twitter")["on"](
      "click",
      function (d) {
        (d["preventDefault"](), redirectTo("twitter"));
      },
    ),
    $("#pop-follow .bt.instagram")["on"](
      "click",
      function (d) {
        if ("UrtHM" !== "UrtHM") {
          (d["preventDefault"](),
            preventAction(function () {
              popupGetApp(!0x0);
            }));
        } else {
          (d["preventDefault"](),
            redirectTo("instagram"));
        }
      },
    ),
    $("#pop-follow .bt.youtube")["on"](
      "click",
      function (d) {
        if ("Matia" !== "Matia") {
          !0x0 === d
            ? l()
            : n["addClass"]("animateFadeOut")[
                "one"
              ](animationEnd, function () {
                l();
              });
        } else {
          (d["preventDefault"](),
            c["STHfX"](redirectTo, "youtube"));
        }
      },
    ),
    $(c["qxjUj"])["on"](
      "click",
      function (d) {
        (d["preventDefault"](), redirectTo("tumblr"));
      },
    ),
    c["SHkpq"]($, "#pop-follow #img-shop")["on"](
      "click",
      function (d) {
        if (c["WAnmZ"] === "WAmTS") {
          (d["preventDefault"](),
            redirectTo("shop-all"));
        } else {
          openPlaylist("mymix", !0x0, !0x0);
        }
      },
    ),
    c["SHkpq"]($, "#pop-credit #bt-feedback")["on"](
      "click",
      function (d) {
        (d["preventDefault"](),
          preventAction(sendFeedback));
      },
    ),
    $(
      "#pop-credit #bt-rating",
    )["on"]("click", function (d) {
      d["preventDefault"]();
      var f =
        isIOS || (appDesktop && isOSX)
          ? build["getInfo"]()["urlRate"]
          : build["getInfo"]()["url"];
      preventAction(function () {
        openURL(f);
      });
    }),
    $("#pop-credit #bt-faq")["on"](
      "click",
      function (d) {
        (d["preventDefault"](),
          redirectTo("faq"));
      },
    ),
    $("#pop-credit #bt-privacy")["on"](
      "click",
      function (d) {
        (d["preventDefault"](), showPP());
      },
    ),
    appBrowserExpo &&
      $("#pop-credit .container")["append"](
        "www.incredibox.com",
      ));
}
function showPP(c) {}
function hidePP() {}
function refusePP() {}
function acceptPP(c) {}
function dialogGetApp(c) {
  var d = { "armUr": "bt.later" };
  (notnull(c) && c["preventDefault"](),
    appBrowserDemo
      ? popupGetApp()
      : appBrowser && isIframe
        ? window["top"]["appEvent"](
            "popupGetApp",
          )
        : boxDialog["open"](
            "To access this feature you have to download the Incredibox app. Let's go? &#128273;",
            "&#128274; Locked",
            [
              STR("bt.sure"),
              STR(d["armUr"]),
            ],
            [],
            !0x0,
          ));
}
function popupGetApp(c) {
  var d = { "PByqc": "<div class='bt bt-long' id='bt-getapp'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-download'></use></svg><div class='txt'>Get app</div></div><div class='hitzone'></div></div>" };
  var f = !0x0 === c ? "action-back" : "action",
    g = d["PByqc"],
    h = "store";
  ((g = isIOS ? "<div class='bt-store' id='bt-getapp'><div class='bck appstore'></div></div>" : g),
    (h = isIOS ? "appstore" : h),
    (g = isAndroid ? "<div class='bt-store' id='bt-getapp'><div class='bck playstore'></div></div>" : g),
    (h = isAndroid ? "playstore" : h),
    boxPopup["open"]({
      "name": "get-full-app",
      "icntype": f,
      "content":
        "\n\t\t\t<div class='title'>Feature locked</div>\n\t\t\t<div class='text'>\n\t\t\t\tWant to access all app's features?<br>\n\t\t\t\tEasy, just download Incredibox!\n\t\t\t\t" + g + "\n\t\t\t\t<div class='mini'>No ads, many musical style, record, share, download your mixes... and many more &#129321;</div>\n\t\t\t</div>",
      "onBoxOpenEnd": function () {
        (!0x0 === c
          ? boxPopup["$icon"]["on"](evtClick, popupRecok)
          : boxPopup["$icon"]["on"](
              evtClick,
              boxPopup["close"],
            ),
          boxPopup["$popup"]
            ["find"]("#bt-getapp")
            ["on"]("click", function (j) {
              (j["preventDefault"](), redirectTo(h));
            }));
      },
      "onBoxCloseStart":
        function () {
          (boxPopup["$icon"]["off"](),
            boxPopup["$popup"]
              ["find"]("#bt-getapp")
              ["off"]());
        },
    }));
}
function popupInfo() {
  var c = {
    "zwWto": function (d, e) {
      return d(e);
    },
    "FhqUJ": function (d) {
      return d();
    },
  };
  (c["FhqUJ"](deleteFocus),
    boxInfo["open"]({
      "static": !0x0,
      "bckclose": !0x0,
      "name": "popup-info",
      "onBoxOpenEnd": function () {
        createFocus("popup-info");
      },
      "onBoxCloseStart":
        function () {
          (deleteFocus(), (focusHistory = []));
        },
      "onBoxCloseEnd": function () {
        boxInfo["$slide"]["reinit"]();
      },
      "onCloseComplete":
        function () {
          c["zwWto"](
            createFocus,
            pageApp ? "home" : "index-select",
          );
        },
    }));
}
function popupParam() {
  var c = {
    "tYUKM": "popup-param",
  };
  (deleteFocus(),
    boxParam["open"]({
      "static": !0x0,
      "bckclose": !0x0,
      "name": "popup-param",
      "onBoxOpenEnd": function () {
        createFocus(c["tYUKM"]);
      },
      "onBoxCloseStart":
        function () {
          (deleteFocus(), (focusHistory = []));
        },
      "onCloseComplete":
        function () {
          createFocus(
            pageApp
              ? "home"
              : "index-select",
          );
        },
    }));
}
function popupSwitch() {
  (deleteFocus(),
    boxSwitch["open"]({
      "static": !0x0,
      "bckclose": !0x0,
      "name": "popup-switch",
      "onBoxOpenEnd": function () {
        createFocus("popup-switch");
      },
      "onBoxCloseStart":
        function () {
          if ("sIAhn" === "sIAhn") {
            (deleteFocus(), (focusHistory = []));
          } else {
            (notnull(e) && e["preventDefault"](),
              O ? ((O = !0x1), unmuteAll(a)) : ((O = !0x0), muteAll(a)));
          }
        },
      "onCloseComplete":
        function () {
          createFocus("home");
        },
    }));
}
function popupAlbum() {
  var c = {
    "xIJMF": function (d, e) {
      return d(e);
    },
    "QmBEx": function (d) {
      return d();
    },
  };
  (deleteFocus(),
    boxAlbum["open"]({
      "static": !0x0,
      "bckclose": !0x0,
      "name": "popup-album",
      "onBoxOpenEnd": function () {
        c["xIJMF"](
          createFocus,
          "popup-album",
        );
      },
      "onBoxCloseStart":
        function () {
          if ("UBgjb" !== "NYGwW") {
            (c["QmBEx"](deleteFocus), (focusHistory = []));
          } else {
            W = !0x1;
          }
        },
      "onCloseComplete":
        function () {
          createFocus("home");
        },
    }),
    saveGA(
      "popup",
      "album",
      "open popup album",
    ));
}
function popupTutoDrag() {
  boxPopup["open"]({
    "name": "drag-and-drop",
    "icntype": "info",
    "bcksize": "mini",
    "bodyclose": !0x0,
    "content":
      "\n\t\t\t<div class='title'>" +
      STR("pop.dragDropTitle") +
      "</div>\n\t\t\t<div class='text'>" +
      STR("txt.tuto1") +
      "</div>",
    "onBoxCloseEnd": function () {
      storage["setItem"](
        "popupTutoDrag",
        "viewed",
      );
    },
  });
}
function popupDrag() {
  var c = { "tCjbz": "pop.dragDropTitle" };
  boxPopup["open"]({
    "name": "drag-and-drop",
    "icntype": "info",
    "bcksize": "mini",
    "bodyclose": !0x0,
    "content":
      "\n\t\t\t<div class='title'>" +
      STR(c["tCjbz"]) +
      "</div>\n\t\t\t<div class='text'>" +
      STR("pop.dragDropText") +
      "</div>",
  });
}
function popupShort() {
  boxPopup["open"]({
    "name": "too-short",
    "icntype": "info",
    "bcksize": "mini",
    "bodyclose": !0x0,
    "content":
      "\n\t\t\t<div class='title'>" +
      STR("pop.toShortTitle") +
      "</div>\n\t\t\t<div class='text'>" +
      STR("pop.toShortText")
        ["split"]("%{minimum_time}")
        ["join"](
          app["recmintime"],
        ) +
      "</div>",
  });
}
function popupBonusPlaying() {
  var c = { "CCVMY": "pop.bonusPlayingText" };
  boxPopup["open"]({
    "name": "bonus-playing",
    "icntype": "info",
    "bcksize": "mini",
    "bodyclose": !0x0,
    "content":
      "\n\t\t\t<div class='title'>" +
      STR("pop.bonusPlayingTitle") +
      "</div>\n\t\t\t<div class='text'>" +
      STR(c["CCVMY"]) +
      "</div>",
  });
}
function popupFindPreviousBonus() {
  var c = {
    "kEVcu": function (d, e) {
      return d(e);
    },
  };
  boxPopup["open"]({
    "name": "find-previous-bonus",
    "icntype": "info",
    "bcksize": "mini",
    "bodyclose": !0x0,
    "content":
      "\n\t\t\t<div class='title'>" +
      c["kEVcu"](STR, "pop.bonusFindPreviousTitle") +
      "</div>\n\t\t\t<div class='text'>" +
      STR("pop.bonusFindPreviousText") +
      "</div>",
  });
}
function popupBonusUnlocked(c) {
  var d = {
    "hbPoT": ".pop",
    "AZXmD": ".bt-mini",
    "ERjDZ": function (g, h) {
      return g(h);
    },
  };
  if ((!modeReplay && !modeRandom) || c) {
    var f =
      "v" +
      appVersion +
      "-popup-bonus-unlock";
    (d["ERjDZ"](
      isnull,
      storage["getItem"](f),
    ) ||
      c) &&
      (storage["setItem"](f, "ok"),
      boxPopup["open"]({
        "name":
          "bonus-unlocked",
        "bcksize": "middle",
        "content": function () {
          var g =
            "\n\t\t\t\t\t\t<div class='popimg'></div>\n\t\t\t\t\t\t<div class='title'>" +
            STR("pop.bonusUnlockTitle") +
            "</div>\n\t\t\t\t\t\t<div class='text'>" +
            STR("pop.bonusUnlockText") +
            "</div>";
          return (
            isMouseDevice &&
              (g +=
                "\n\t\t\t\t\t\t\t<div class='content'>\n\t\t\t\t\t\t\t\t<div class='bt-mini light'><div class='txt'>" +
                STR("bt.gotit") +
                "</div><div class='hitzone'></div></div>\n\t\t\t\t\t\t\t</div>"),
            g
          );
        },
        "onBoxOpenStart":
          function () {
            (boxPopup["$popup"][
              "addClass"
            ](
              "pop-bonus-unlock",
            ),
              boxPopup["$popup"]
                ["find"](d["hbPoT"])
                ["append"](
                  "<div id='pointe'></div>",
                ),
              calcPointePosX(0x1));
          },
        "onBoxOpenEnd": function () {
          isMouseDevice
            ? boxPopup["$popup"]
                ["find"](d["AZXmD"])
                ["on"](evtClick, function (g) {
                  (g[
                    "preventDefault"
                  ](),
                    boxPopup["close"]());
                })
            : $body["on"](evtClick, boxPopup["clickBck"]);
        },
        "onBoxCloseStart":
          function () {
            isMouseDevice
              ? boxPopup["$popup"]
                  ["find"](".bt-mini")
                  ["off"]()
              : $body["off"](
                  evtClick,
                  boxPopup["clickBck"],
                );
          },
        "onBoxCloseEnd": function () {
          if ("chNdq" === "chNdq") {
            (boxPopup["$popup"][
              "removeClass"
            ](
              "pop-bonus-unlock",
            ),
              boxPopup["$popup"]
                ["find"]("#pointe")
                ["remove"]());
          } else {
            return Math["round"](
              Math["random"]() * c,
            );
          }
        },
      }));
  }
}
function popupBonusFindNext(c) {
  var d = {
    "wtSph": "pop-bonus-unlock",
    "cMMxb": function (g, h) {
      return g + h;
    },
    "NrqsQ": function (g) {
      return g();
    },
  };
  if ((!modeReplay && !modeRandom) || c) {
    if ("KQTCl" !== "KQTCl") {
      return d;
    } else {
      var f = d["cMMxb"](
        "v" + appVersion,
        "-popup-bonus-next",
      );
      (isnull(storage["getItem"](f)) || c) &&
        (storage["setItem"](f, "ok"),
        isToolbarOpen && d["NrqsQ"](closeTool),
        boxPopup["open"]({
          "name": "find-next-bonus",
          "bcksize": "middle",
          "content": function () {
            var h =
              "\n\t\t\t\t\t\t<div class='title'>" +
              STR("pop.bonusFindNextTitle") +
              "</div>\n\t\t\t\t\t\t<div class='text'>" +
              STR("pop.bonusFindNextText") +
              "</div>";
            return (
              isMouseDevice &&
                (h +=
                  "\n\t\t\t\t\t\t<div class='content'>\n\t\t\t\t\t\t\t<div class='bt-mini light'><div class='txt'>" +
                  STR("bt.gotit") +
                  "</div><div class='hitzone'></div></div>\n\t\t\t\t\t\t</div>"),
              h
            );
          },
          "onBoxOpenStart":
            function () {
              (boxPopup["$popup"]["addClass"](
                "pop-bonus-unlock",
              ),
                boxPopup["$popup"]
                  ["find"](".pop")
                  ["append"]("<div id='pointe'></div>"),
                calcPointePosX(0x2));
            },
          "onBoxOpenEnd": function () {
            isMouseDevice
              ? boxPopup["$popup"]
                  ["find"](".bt-mini")
                  ["on"](evtClick, function (h) {
                    (h["preventDefault"](),
                      boxPopup["close"]());
                  })
              : $body["on"](
                  evtClick,
                  boxPopup["clickBck"],
                );
          },
          "onBoxCloseStart":
            function () {
              isMouseDevice
                ? boxPopup["$popup"]
                    ["find"](".bt-mini")
                    ["off"]()
                : $body["off"](
                    evtClick,
                    boxPopup["clickBck"],
                  );
            },
          "onBoxCloseEnd": function () {
            (boxPopup["$popup"]["removeClass"](
              d["wtSph"],
            ),
              boxPopup["$popup"]
                ["find"]("#pointe")
                ["remove"]());
          },
        }));
    }
  }
}
function calcPointePosX(c) {
  var d = {
    "xhGoS": function (k, l) {
      return k(l);
    },
    "nTHoL": function (k, l) {
      return k(l);
    },
    "RTfAn": "#app-incredibox",
    "CKweb": function (k, l) {
      return k * l;
    },
  };
  var f =
      d["xhGoS"]($, "#bt-bonus-" + c)[
        "offset"
      ]()["left"] -
      d["xhGoS"]($, "#box-bt2")[
        "offset"
      ]()["left"] +
      d["nTHoL"]($, d["RTfAn"])[
        "offset"
      ]()["left"],
    g = $("#pop-popup .pop")["offset"]()[
      "left"
    ],
    h = $("body")["hasClass"](
      "ultrawide",
    )
      ? 0.8
      : 0x1,
    j = (f - g) / stageScale / popupScale;
  ((j +=
    (d["CKweb"](0x56, h) * stageScale) / 0x2 -
    (0x20 * stageScale * popupScale) / 0x2),
    $("#pointe")["css"]({
      "transform":
        "translateX(" +
        Math["floor"](j) +
        "px)",
    }));
}
function popupRecok() {
  var c = {
    "xHrSu": ".bt.replay",
    "GwRQF": "pop.recOkTitle",
  };
  ((checkTimeRecok = getTime()), deleteFocus());
  var d =
    "\n\t\t<div class='bt bt-haut retry'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-reset'></use></svg></div><div class='txt'>" +
    STR("bt.retry") +
    "</div><div class='hitzone'></div></div>\n\t\t<div class='bt bt-haut replay'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-eye'></use></svg></div><div class='txt'>" +
    STR("bt.replay") +
    "</div><div class='hitzone'></div></div>\n\t\t<div class='bt bt-haut save'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-edit'></use></svg></div><div class='txt'>" +
    STR("bt.save") +
    "</div><div class='hitzone'></div></div>\n\t";
  (appBrowserDemo &&
    (d =
      "\n\t\t\t<div class='bt bt-haut replay'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-eye'></use></svg></div><div class='txt'>" +
      STR("bt.replay") +
      "</div><div class='hitzone'></div></div>\n\t\t\t<div class='bt bt-haut share'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-share'></use></svg></div><div class='txt'>" +
      STR("bt.share") +
      "</div><div class='hitzone'></div></div>\n\t\t\t<div class='bt bt-haut download'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-download'></use></svg></div><div class='txt'>Get MP3</div><div class='hitzone'></div></div>\n\t\t"),
    boxPopup["open"]({
      "name": "record-complete",
      "icntype": "action",
      "content":
        "\n\t\t\t<div class='title'>" +
        STR(c["GwRQF"]) +
        "</div>\n\t\t\t<div class='content'>\n\t\t\t\t<div class='box-bt-haut'>\n\t\t\t\t\t" +
        d +
        "\n\t\t\t\t</div>\t\n\t\t\t</div>",
      "onBoxOpenEnd": function () {
        (boxPopup["$icon"]["on"](
          evtClick,
          boxPopup["close"],
        ),
          boxPopup["$popup"]
            ["find"](c["xHrSu"])
            ["on"](evtClick, function (f) {
              (f["preventDefault"](), preventAction(clickReplayMix));
            }),
          appBrowserDemo
            ? (boxPopup["$popup"]
                ["find"](
                  ".bt.share",
                )
                ["on"](evtClick, function (f) {
                  (f[
                    "preventDefault"
                  ](),
                    preventAction(function () {
                      if (
                        "VektU" === "Mlmkh"
                      ) {
                        (a["checkState"](),
                          (P = f),
                          (w = f["getId"]()),
                          (D = t),
                          (A = o["imgData"]),
                          (F = o["headHeight"]),
                          (S = o["imgSprite"]),
                          (G = o["color"]),
                          (k = A["length"]),
                          (T = !0x0),
                          p["css"]({
                            "background-color":
                              "#" + G,
                          }),
                          W
                            ? a["mode"](
                                "waiting",
                              )
                            : ((y = !0x0),
                              TweenMax[
                                "delayedCall"
                              ](i, function () {
                                a["rebond"](n);
                              })),
                          recordMix["xmlAction"](
                            "append",
                            a,
                          ));
                      } else {
                        popupGetApp(!0x0);
                      }
                    }));
                }),
              boxPopup["$popup"]
                ["find"](".bt.download")
                ["on"](evtClick, function (f) {
                  (f["preventDefault"](),
                    preventAction(function () {
                      popupGetApp(!0x0);
                    }));
                }))
            : (boxPopup["$popup"]
                ["find"](".bt.retry")
                ["on"](evtClick, function (f) {
                  (f["preventDefault"](),
                    preventAction(clickRetryMix));
                }),
              boxPopup["$popup"]
                ["find"](".bt.save")
                ["on"](evtClick, function (f) {
                  (f["preventDefault"](), preventAction(clickSaveMix));
                })),
          createFocus("popup-record-complete"),
          unlock());
      },
      "onBoxCloseStart":
        function () {
          (deleteFocus(),
            boxPopup["$icon"]["off"](),
            boxPopup["$popup"]
              ["find"](".bt")
              ["off"]());
        },
      "onBoxCloseEnd": function () {
        (boxPopup["$icon"]["off"](),
          boxPopup["$popup"]
            ["find"](".bt")
            ["off"]());
      },
      "onCloseComplete":
        function () {
          (removeInArray("popup-record-complete", focusHistory),
            modeReplay || createFocus("toolbar"));
        },
    }));
}
var checkTimeRecok = 0x0;
function canIclickRecok() {
  return getTime() - checkTimeRecok > 0x258;
}
function clickRetryMix() {
  canIclickRecok() &&
    (appBrowserDemo &&
      withAdBreak &&
      callAd("next", "retry-mix"),
    boxPopup["close"](),
    TweenMax["delayedCall"](0.2, startRecordMode));
}
function clickReplayMix() {
  canIclickRecok() &&
    (boxPopup["close"](),
    startReplayMode(),
    saveGA("mix", "replay"));
}
function clickSaveMix() {
  popupForm();
}
function popupForm() {
  var c = {
    "dLQMl": function (d, e) {
      return d(e);
    },
    "nbMyC": "popup-save-form",
    "Uwhos":
      ".formline:not(.ic-private)",
    "xIHOP": function (d, e, f) {
      return d(e, f);
    },
  };
  boxPopup["open"]({
    "name": "save-form",
    "icntype": "action-back",
    "content": function () {
      var d =
        "\n\t\t\t<div class='title'>" +
        STR("pop.formTitle") +
        "</div>\n\t\t\t<div class='content'>\n\t\t\t\t<form action='javascript:clickBtValidFormMix()' method='post' target='_self' autocomplete='off'>\n\t\t\t\t\t<div class='formzone'>\n\t\t\t\t\t\t<div class='formline ic-name'><div class='icn-box'><svg class='icn-svg'><use xlink:href='#ic-user-mini'></use></svg></div><input type='text' id='input-name' placeholder='" +
        STR("txt.inputName") +
        "' value='" +
        user["djname"] +
        "' maxlength='26' autocorrect='off' spellcheck='false'/></div>\n\t\t\t\t\t\t<div class='formline ic-title'><div class='icn-box'><svg class='icn-svg'><use xlink:href='#ic-note-mini'></use></svg></div><input type='text' id='input-title' placeholder='" +
        STR("txt.inputTitle") +
        "' value='' maxlength='26' autocorrect='off' spellcheck='false'/></div>\n\t\t\t\t\t\t<div class='formline ic-dedi'><div class='icn-box'><svg class='icn-svg'><use xlink:href='#ic-like-mini'></use></svg></div><input type='text' id='input-dedi' placeholder='" +
        STR("txt.dedicatedTo")
          ["split"]("%{name}")
          ["join"]("...") +
        "' value='' maxlength='26' autocorrect='off' spellcheck='false'/></div>";
      return (
        appBrowser ||
          (d +=
            "<div class='formline ic-private'>\n\t\t\t\t\t\t\t<div class='icn-box'><svg class='icn-svg'><use xlink:href='#ic-view-mini'></use></svg></div>\n\t\t\t\t\t\t\t<div class='bt-onofftext active'>\n\t\t\t\t\t\t\t\t<div class='slider'></div>\n\t\t\t\t\t\t\t\t<div class='txtbox'>\n\t\t\t\t\t\t\t\t\t<div class='label'>" +
            STR("bt.private") +
            "</div>\n\t\t\t\t\t\t\t\t\t<div class='label'>" +
            c["dLQMl"](STR, "bt.public") +
            "</div>\n\t\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t</div>"),
        (d +=
          "</div>\n\t\t\t\t\t<div class='btzone'>\n\t\t\t\t\t\t<div class='bt valid'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-check'></use></svg></div><div class='hitzone'></div></div>\n\t\t\t\t\t</div>\n\t\t\t\t\t<input type='submit' style='visibility:hidden;position:absolute'/><div class='clear'></div>\n\t\t\t\t</form>\n\t\t\t</div>"),
        appBrowser && !appBrowserExpo && (d += "<div style='margin-top: 25px; color:#777; font-size:14px; line-height:20px;'>These infos are public and will appear in the Incredibox's Playlist.<br>Don't use your real name, choose a nice pseudo instead &#128521;</div>"),
        d
      );
    },
    "onBoxOpenEnd": function () {
      var d = {
        "HwLco": function (h, i) {
          return h(i);
        },
      };
      if (
        (createFocus(c["nbMyC"]),
        boxPopup["$icon"]["on"](evtClick, popupRecok),
        boxPopup["$popup"]
          ["find"](".bt.valid")
          ["on"](evtClick, function (h) {
            (h["preventDefault"](),
              preventAction(clickBtValidFormMix));
          }),
        appBrowser ||
          appDesktop ||
          (boxPopup["$popup"]
            ["find"](c["Uwhos"])
            ["on"](evtPress, function (h) {
              (boxPopup["$popup"]
                ["find"](".formline")
                ["off"](evtPress),
                Spinner["add"](
                  d["HwLco"]($, this)["find"](
                    ".icn-box",
                  ),
                ));
            }),
          boxPopup["$popup"]
            ["find"](".formline input")
            ["on"]("focus", function () {
              (boxPopup["$popup"]
                ["find"](".formline input")
                ["off"]("focus"),
                Spinner["reset"]());
            })),
        !appBrowser && !isSafeMode())
      ) {
        var f = boxPopup["$popup"]["find"](
            ".formline.ic-private .bt-onofftext",
          ),
          g = boxPopup["$popup"]["find"](
            ".formline.ic-private svg use",
          );
        f["on"](evtClick, function (h) {
          (h["preventDefault"](),
            f["hasClass"]("active")
              ? (f["removeClass"]("active"),
                g["attr"](
                  "xlink:href",
                  "#ic-lock-mini",
                ))
              : (f["addClass"]("active"),
                g["attr"](
                  "xlink:href",
                  "#ic-view-mini",
                )));
        });
      }
    },
    "onBoxCloseStart":
      function () {
        (c["xIHOP"](
          removeInArray,
          "popup-save-form",
          focusHistory,
        ),
          deleteFocus(),
          boxPopup["$icon"]["off"](),
          boxPopup["$popup"]
            ["find"](".bt")
            ["off"](),
          boxPopup["$popup"]
            ["find"](".bt-onofftext")
            ["off"](),
          boxPopup["$popup"]
            ["find"]("input")
            ["off"](),
          appBrowser ||
            appDesktop ||
            (boxPopup["$popup"]
              ["find"](".formline")
              ["off"](),
            boxPopup["$popup"]
              ["find"](
                ".formline input",
              )
              ["off"]()),
          appMobile && blurAll());
      },
  });
}
var translateObj,
  formProcessing = !0x1;
function clickBtValidFormMix() {
  var j = {
    "KkfNM":
      "pop.noCoServerText",
    "DZAgQ": ".formzone .formline input",
    "YFrjQ": function (V) {
      return V();
    },
    "Zbgte": function (V, W) {
      return V(W);
    },
    "XGLRD": function (V, W) {
      return V(W);
    },
    "hVxIV": function (V, W, X, Y) {
      return V(W, X, Y);
    },
    "LxEaK": function (V, W, X) {
      return V(W, X);
    },
    "OHvOA":
      "pop.noNetworkTitle",
  };
  if (
    boxPopup["$popup"]
      ["find"](j["DZAgQ"])
      ["hasClass"]("focused")
  )
    return !0x1;
  if ((launchImmersiveMode(), !formProcessing)) {
    ((formProcessing = !0x0), lock());
    var q =
        appBrowserExpo ||
        isSafeMode() ||
        !boxPopup["$popup"]
          ["find"](
            ".formzone .bt-onofftext",
          )
          ["hasClass"]("active"),
      w = boxPopup["$popup"]["find"](
        ".formzone #input-name",
      ),
      y = boxPopup["$popup"]["find"](
        ".formzone #input-title",
      ),
      z = boxPopup["$popup"]["find"](
        ".formzone #input-dedi",
      ),
      A = w["val"]()["substr"](0x0, 0x1a),
      B = y["val"]()["substr"](0x0, 0x1a),
      E = z["val"]()["substr"](0x0, 0x1a),
      F = trim(recordMix["getXML"]()),
      G = j["YFrjQ"](getUniqLink),
      H = getDateNow(),
      I = app["version"],
      J = trustAppMobile
        ? device["platform"][
            "toLowerCase"
          ]()
        : machine["osName"],
      K = trustAppMobile
        ? device["version"]
        : machine["osVersion"],
      L = trustAppMobile
        ? device["model"]
        : machine["deviceModel"],
      M = build["getInfo"]()["version"],
      N = machine["uuid"];
    machine["browserUserAgent"];
    ((A = cleanInputText(A, w)),
      (B = cleanInputText(B, y)),
      (E = cleanInputText(E, z)));
    var O = regexList["classic"],
      P = A["split"](" ")["join"](""),
      Q = B["split"](" ")["join"](""),
      R = E["split"](" ")["join"]("");
    if (O["test"](P)) invalidField(w);
    else if (O["test"](Q)) invalidField(y);
    else if (O["test"](R)) invalidField(z);
    else if ("" === P) j["Zbgte"](invalidField, w);
    else if ("" === Q) invalidField(y);
    else {
      (deleteFocus(),
        boxPopup["$popup"]
          ["find"](".formzone input")
          ["blur"]());
      var S = {
        "mymix": !0x0,
        "online": !0x1,
        "link": G,
        "name": j["Zbgte"](ucwords, A),
        "title": ucwords(B),
        "dedi": ucwords(E),
        "mix": F,
        "date": H,
        "app": I,
        "appcode": M,
        "model": L,
        "os": J,
        "uuid": N,
        "osversion": K,
        "nbview": 0x0,
        "nblike": 0x0,
        "user": user,
        "platform": target,
        "lang_user": user["lang"],
        "lang_machine":
          machine["language"],
        "private": q ? 0x1 : 0x0,
      };
      appBrowserExpo &&
        (S["dedi"] =
          "Design Inspire");
      var T = boxPopup["$popup"]["find"](
        ".bt.valid",
      );
      (Spinner["add"](T),
        recordMix["setData"](S),
        localMixObject["saveMix"](S),
        (mixToShare = S),
        j["XGLRD"](setUserInfo, {
          "djname": ucwords(A),
        }),
        delete XHRmemotime["mymix"],
        saveGA(
          "mix",
          "save_local",
        ),
        hasNetwork
          ? appBrowser
            ? j["hVxIV"](
                saveMixDB,
                S,
                function () {
                  U(T);
                },
                function () {
                  (boxDialog["open"](
                    STR(j["KkfNM"]),
                    STR("pop.noCoServerTitle"),
                    [STR("bt.ok")],
                  ),
                    Spinner["reset"](),
                    (formProcessing = !0x1),
                    unlock());
                },
              )
            : j["LxEaK"](saveMixDB, S, function () {
                U(T);
              })
          : appBrowser
            ? (Spinner["reset"](),
              (formProcessing = !0x1),
              unlock(),
              boxDialog["open"](
                STR("pop.noNetworkText"),
                STR(j["OHvOA"]),
                [STR("bt.ok")],
                [],
              ))
            : U(T));
    }
  }
  function U(V) {
    TweenMax["delayedCall"](0x1, function () {
      (Spinner["reset"](), popupMixSaved());
    });
  }
}
function invalidField(c) {
  (c["addClass"]("invalid")[
    "one"
  ](animationEnd, function (d) {
    $(d["target"])[
      "removeClass"
    ]("invalid");
  }),
    (formProcessing = !0x1),
    unlock());
}
function keyboardOpen(c) {
  var d = {
    "wdQma": function (k, l) {
      return k + l;
    },
    "kiXVy": function (k, l) {
      return k - l;
    },
    "QuZvg":
      ".formline input",
  };
  (TweenMax["set"](boxPopup["$popup"], {
    "scrollTo": { "y": 0x0 },
  }),
    boxPopup["$popup"]["addClass"](
      "keyboardOpen",
    ));
  var f = boxPopup["$popup"]["find"](
      "#input-name",
    ),
    g = c["keyboardHeight"],
    h = d["kiXVy"](screenH, g) / 0x2,
    j = f["height"]() / 0x2;
  (boxPopup["$popup"]
    ["find"](d["QuZvg"])
    ["each"](function () {
      var k = $(this),
        l =
          Math["round"](
            d["wdQma"](
              k["position"]()["top"] - h,
              j,
            ),
          ) / stageScale;
      k["focus"](function (m) {
        TweenMax["to"](boxPopup["$popup"], 0.4, {
          "scrollTo": { "y": l },
          "ease": Quint["easeInOut"],
        });
      });
    }),
    f["focus"]());
}
function keyboardClose() {
  var c = { "bPEYR": "keyboardOpen" };
  TweenMax["to"](boxPopup["$popup"], 0.5, {
    "scrollTo": { "y": 0x0 },
    "ease": Quint["easeInOut"],
    "onComplete": function () {
      boxPopup["$popup"][
        "removeClass"
      ](c["bPEYR"]);
    },
  });
}
function blurAll() {
  var c = {
    "LjCpH": function (d, e) {
      return d(e);
    },
  };
  (c["LjCpH"](notnull, document["activeElement"]) &&
    document["activeElement"]["blur"](),
    isAndroid && launchImmersiveMode());
}
function listenFocus() {
  var c = {
    "ConCs": "LBKJJ",
    "FBbmG": "wcPIE",
  };
  var d = !0x1;
  isIOS &&
    (document["addEventListener"](
      "focusin",
      function () {
        d = !0x0;
      },
    ),
    document[
      "addEventListener"
    ]("focusout", function () {
      var f = {
        "oEOpA": function (g, h) {
          return g < h;
        },
        "xgnAD": function (g, h) {
          return g < h;
        },
        "haVgL": function (g, h, i) {
          return g(h, i);
        },
      };
      if ("wapIS" !== "wapIS") {
        if (
          ((screenW =
            document["body"][
              "offsetWidth"
            ]),
          (screenH =
            document["body"]["offsetHeight"]),
          trustAppMobile
            ? ((screenW = screen["width"]),
              (screenH = screen["height"]))
            : ((screenW =
                document["body"]["offsetWidth"]),
              (screenH =
                document["body"][
                  "offsetHeight"
                ])),
          isIOS && screenH > screenW)
        ) {
          var h = screenW;
          ((screenW = screenH), (screenH = h));
        }
      } else {
        ((d = !0x1),
          setTimeout(function () {
            if (c["ConCs"] === c["FBbmG"]) {
              XHRmemotime["mymix"] = new Date();
              for (
                var k = o["list"],
                  l = [],
                  m = 0x0,
                  n = k["length"];
                f["oEOpA"](m, n);
                m++
              ) {
                var o = jsonDecode(k[m]);
                l["push"](parseInt(o["id"]));
                var p = m["getMix"](
                  "mix-" + o["link"],
                );
                ((p["id"] = o["id"]),
                  (p["newnbview"] = o["nbview"]),
                  (p["newnblike"] =
                    o["nblike"]),
                  m["saveMix"](p));
              }
              if (
                f["xgnAD"](
                  l["length"],
                  n["length"],
                )
              ) {
                var q = f["haVgL"](uniqueBetweenArray, l, n);
                for (var r of q) m["deleteMixById"](r);
              }
              void 0x0 !== t && t();
            } else {
              d || window["scrollTo"](0x0, 0x0);
            }
          }, 0xfa));
      }
    }));
}
function popupConvertMix() {
  var c = {
    "axOqD": function (f, g, h, i) {
      return f(g, h, i);
    },
    "twaGO": function (f, g, h) {
      return f(g, h);
    },
    "lskvC": function (f, g) {
      return f(g);
    },
  };
  var d = $mixlist["hasClass"]("show")
    ? "action"
    : "action-back";
  boxPopup["open"]({
    "name": "convert-mix",
    "icntype": d,
    "content":
      "\n\t\t\t<div class='title'>" +
      c["lskvC"](STR, "pop.convertMixTitle") +
      "</div>\n\t\t\t<div class='text'>" +
      STR(
        "pop.convertMixText",
      ) +
      "</div>\n\t\t\t<div class='content'>\n\t\t\t\t<div id='convert-loader-box' class='progress-box'><div class='scale'><div class='progress-bar'></div></div></div>\n\t\t\t\t<a class='bt bt-long download' id='bt-save-file'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-download'></use></svg><div class='txt'>" +
      STR("bt.saveFile") +
      "</div></div><div class='hitzone'></div></a>\n\t\t\t\t<div class='spinner-box spin'><svg class='icn-svg col-version'><use xlink:href='#ic-loader'></use></svg></div>\n\t\t\t</div>",
    "onBoxOpenEnd": function () {
      (createFocus("popup-convert-mix"),
        boxPopup["$icon"]["on"](evtClick, function () {
          "action" == d
            ? boxPopup["close"]()
            : popupMixSaved();
        }),
        notnull(mixToShare) &&
          c["axOqD"](
            startConvert,
            contextAudio,
            mixToShare,
            boxPopup["$popup"]["find"](
              ".content",
            ),
          ));
    },
    "onBoxCloseStart":
      function () {
        (removeInArray(
          "popup-convert-mix",
          focusHistory,
        ),
          c["twaGO"](
            removeInArray,
            "popup-convert-mix-ready",
            focusHistory,
          ),
          deleteFocus(),
          boxPopup["$icon"]["off"](),
          stopConvert());
      },
  });
}
function popupMixSaved() {
  var c = {
    "PqMlu":
      "pop.shareText",
    "jbsSX": "qgkin",
    "PzGIP": function (d, e) {
      return d(e);
    },
    "bnziB": function (d, e) {
      return d || e;
    },
  };
  ((formProcessing = !0x1),
    boxPopup["open"]({
      "name": "mix-saved",
      "icntype": "action",
      "content": function () {
        var d = STR(
          appBrowser ? "pop.shareTextBrowser" : c["PqMlu"],
        );
        ((d =
          0x1 == mixToShare["private"]
            ? d["split"]("<br>")[0x0]
            : d),
          appBrowserExpo && (d = "Your mix has been saved.<br>Now you can share it!"));
        var f = "";
        return (
          (trustAppMobile || appBrowserExpo) &&
            (f +=
              "<div class='bt bt-haut link color'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-link'></use></svg></div><div class='txt'>" +
              STR("bt.link") +
              "</div><div class='hitzone'></div></div>"),
          (f +=
            "<div class='bt bt-haut share color'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-share'></use></svg></div><div class='txt'>" +
            STR("bt.share") +
            "</div><div class='hitzone'></div></div>"),
          isComputer &&
            (f +=
              "<div class='bt bt-haut download color hoverLocked'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-download'></use></svg></div><div class='txt'>" +
              STR("bt.exportFile") +
              "</div><div class='ic-locked'><svg class='icn-svg'><use xlink:href='#ic-lock'></use></svg></div><div class='hitzone'></div></div>"),
          (f +=
            "<div class='bt bt-haut mixlist color hoverLocked'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-mixlist'></use></svg></div><div class='txt'>" +
            STR("bt.myMix") +
            "</div><div class='ic-locked'><svg class='icn-svg'><use xlink:href='#ic-lock'></use></svg></div><div class='hitzone'></div></div>"),
          "\n\t\t\t\t<div class='title'>" +
            STR("pop.shareTitle") +
            "</div>\n\t\t\t\t<div class='text'>" +
            d +
            "</div>\n\t\t\t\t<div class='content'>\n\t\t\t\t\t<div class='box-bt-haut'>" +
            f +
            "</div>\n\t\t\t\t</div>"
        );
      },
      "onBoxOpenEnd": function () {
        if ("vImZp" !== c["jbsSX"]) {
          (c["PzGIP"](createFocus, "popup-mix-saved"),
            boxPopup["$icon"]["on"](
              evtClick,
              boxPopup["close"],
            ),
            c["bnziB"](trustAppMobile, appBrowserExpo) &&
              boxPopup["$popup"]
                ["find"](".bt.link")
                ["on"](evtClick, function (d) {
                  d["preventDefault"]();
                  var f = $(this);
                  preventAction(function () {
                    clickBtCopyLink(f);
                  });
                }),
            boxPopup["$popup"]
              ["find"](".bt.share")
              ["on"](evtClick, function (d) {
                d["preventDefault"]();
                var f = $(this);
                preventAction(function () {
                  clickBtShareGlobal(f);
                });
              }),
            appBrowser
              ? boxPopup["$popup"]
                  ["find"](
                    ".bt.mixlist",
                  )
                  ["on"](evtClick, dialogGetApp)
              : boxPopup["$popup"]
                  ["find"](".bt.mixlist")
                  ["on"](evtClick, function (d) {
                    (d[
                      "preventDefault"
                    ](),
                      preventAction(clickBtGoToMixlist));
                  }),
            boxPopup["$popup"]
              ["find"](".bt.download")
              ["on"](evtClick, function (d) {
                (d["preventDefault"](),
                  appBrowser
                    ? dialogGetApp()
                    : preventAction(function () {
                        socialSharingOk("download");
                      }));
              }),
            unlock());
        } else {
          for (var e = 0x0, f = e["length"]; e < f; e++)
            e[e] = 0x0 | e[e];
          return e;
        }
      },
      "onBoxCloseStart":
        function () {
          (deleteFocus(),
            boxPopup["$icon"]["off"](),
            boxPopup["$popup"]
              ["find"](".bt")
              ["off"]());
        },
      "onCloseComplete":
        function () {
          (onGame && createFocus("toolbar"),
            (mixToShare = {}));
        },
    }));
}
function clickBtShareGlobal(c) {
  socialSharing("global", c || $(this));
}
function clickBtShareMail(c) {
  socialSharing("mail", c || $(this));
}
function clickBtShareFacebook(c) {
  socialSharing("facebook", c || $(this));
}
function clickBtShareTwitter(c) {
  var d = {
    "RXNrp": function (f, g, h) {
      return f(g, h);
    },
  };
  d["RXNrp"](
    socialSharing,
    "twitter",
    c || $(this),
  );
}
function clickBtShareLink(c) {
  socialSharing("link", c || $(this));
}
function clickBtCopyLink(c) {
  var d = { "GvPnW": "clipboard" };
  socialSharing(d["GvPnW"], c || $(this));
}
function clickBtGoToMixlist() {
  backToHome(function () {
    openPlaylist("mymix", !0x0, !0x0);
  });
}
function popupGlobalShare() {
  var c = {
    "FcMuj": ".bt.twitter",
    "ySGRu": "bt.share",
  };
  var d = $mixlist["isOpen"]()
    ? "action"
    : "action-back";
  boxPopup["open"]({
    "name": "global-share",
    "icntype": d,
    "bcksize": isMixReplay
      ? "mini"
      : "",
    "content":
      "\n\t\t\t<div class='title'>" +
      STR(c["ySGRu"]) +
      "</div>\n\t\t\t<div class='content'>\n\t\t\t\t<div class='box-bt-haut'>\n\t\t\t\t\t<div class='bt bt-haut mail color'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-mail'></use></svg></div><div class='txt'>Mail</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt bt-haut facebook color'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-facebook'></use></svg></div><div class='txt'>Facebook</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt bt-haut twitter color'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-twitter'></use></svg></div><div class='txt'>Twitter</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt bt-haut link color'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-link'></use></svg></div><div class='txt'>" +
      STR("bt.link") +
      "</div><div class='hitzone'></div></div>\n\t\t\t\t</div>\n\t\t\t</div>",
    "onBoxOpenEnd": function () {
      (createFocus(
        "popup-global-share",
      ),
        boxPopup["$popup"]
          ["find"](".bt.mail")
          ["on"](evtClick, function (f) {
            if ("LXwvS" !== "SGDkm") {
              (f["preventDefault"](),
                preventAction(function () {
                  socialSharingOk("mail");
                }));
            } else {
              (f["preventDefault"](), preventAction(clickRetryMix));
            }
          }),
        boxPopup["$popup"]
          ["find"](".bt.facebook")
          ["on"](evtClick, function (f) {
            (f["preventDefault"](),
              preventAction(function () {
                socialSharingOk("facebook");
              }));
          }),
        boxPopup["$popup"]
          ["find"](c["FcMuj"])
          ["on"](evtClick, function (f) {
            (f["preventDefault"](),
              preventAction(function () {
                socialSharingOk("twitter");
              }));
          }),
        boxPopup["$popup"]
          ["find"](".bt.link")
          ["on"](evtClick, function (f) {
            var g = {
              "MgaIV": "webkitAnimationEnd",
              "gFvmG": function (h, i) {
                return h(i);
              },
            };
            if ("owtwc" === "OxZvZ") {
              var i,
                j = document["createElement"](
                  "div",
                ),
                k = {
                  "animation": b(
                    "0x42f",
                  ),
                  "OAnimation":
                    "oanimationend",
                  "MozAnimation": b(
                    "0x42f",
                  ),
                  "WebkitAnimation":
                    g["MgaIV"],
                };
              for (i in k)
                if (
                  k["hasOwnProperty"](i) &&
                  void 0x0 !== j["style"][i]
                )
                  return k[i];
              return null;
            } else {
              (f["preventDefault"](),
                preventAction(function () {
                  g["gFvmG"](
                    socialSharingOk,
                    "clipboard",
                  );
                }));
            }
          }),
        "action" == d
          ? boxPopup["$popup"]
              ["find"]("span.icon")
              ["on"](evtClick, boxPopup["close"])
          : boxPopup["$popup"]
              ["find"]("span.icon")
              ["on"](evtClick, popupMixSaved),
        unlock());
    },
    "onBoxCloseStart":
      function () {
        (removeInArray("popup-global-share", focusHistory),
          deleteFocus(),
          boxPopup["$popup"]
            ["find"]("span.icon")
            ["off"](),
          boxPopup["$popup"]
            ["find"](".bt")
            ["off"]());
      },
    "onBoxCloseEnd": function () {
      (createFocus(focusHistory[focusHistory["length"] - 0x1]),
        Spinner["reset"]());
    },
  });
}
function popupEmail() {
  var c = {
    "zsXFm": function (d, e) {
      return d(e);
    },
  };
  boxPopup["open"]({
    "name": "email-form",
    "icntype":
      "action-back",
    "bcksize": isMixReplay
      ? "mini"
      : "",
    "content":
      "\n\t\t\t<div class='title'>" +
      c["zsXFm"](STR, "pop.formEmailTitle") +
      "</div>\n\t\t\t<div class='content'>\n\t\t\t\t<form action='javascript:clickBtValidFormEmail()' method='post' target='_self' autocomplete='off'>\n\t\t\t\t\t<div class='formzone'>\n\t\t\t\t \t\t<div class=\"formline ic-name\"><div class=\"icn-box\"><svg class=\"icn-svg\"><use xlink:href=\"#ic-user-mini\"></use></svg></div><input type=\"text\" id=\"input-name\" placeholder=\"" +
      STR(
        "txt.inputEmailSender",
      ) +
      "\" value=\"" +
      (notnull(user["djname"])
        ? user["djname"]
        : "") +
      "\" maxlength=\"26\" autocorrect=\"off\" spellcheck=\"false\"/></div>\n\t\t\t\t\t\t<div class='formline ic-email'><div class='icn-box'><svg class='icn-svg'><use xlink:href='#ic-at-mini'></use></svg></div><input type='email' id='input-email' placeholder='" +
      c["zsXFm"](STR, "txt.inputEmailRecipient") +
      "' value='' maxlength='254' autocorrect='off' spellcheck='false'/></div>\n\t\t\t\t\t</div>\n\t\t\t\t\t<div class='btzone'>\n\t\t\t\t\t\t<div class='bt valid'><div class='bck'><svg class='icn-svg'><use xlink:href='#ic-check'></use></svg></div><div class='hitzone'></div></div>\n\t\t\t\t\t</div>\n\t\t\t\t\t<input type='submit' style='visibility:hidden;position:absolute'/><div class='clear'></div>\n\t\t\t\t</form>\n\t\t\t</div>",
    "onBoxOpenEnd": function () {
      var d = { "oLenX": "JlTTb" };
      (createFocus("popup-email-form"),
        boxPopup["$icon"]["on"](
          evtClick,
          popupGlobalShare,
        ),
        boxPopup["$popup"]
          ["find"](".bt.valid")
          ["on"](evtClick, function (f) {
            if (d["oLenX"] === d["oLenX"]) {
              (f["preventDefault"](),
                preventAction(clickBtValidFormEmail));
            } else {
              return E;
            }
          }));
    },
    "onBoxCloseStart":
      function () {
        (removeInArray("popup-email-form", focusHistory),
          deleteFocus(),
          boxPopup["$icon"]["off"](),
          blurAll());
      },
    "onBoxCloseEnd": function () {
      formProcessing = !0x1;
    },
  });
}
function clickBtValidFormEmail() {
  var d = {
    "BClIl": function (w, z) {
      return w !== z;
    },
    "pryap": "pop.shareErrorText",
    "IwUyG": "pop.shareErrorTitle",
    "oFXTF": "mix/",
    "EeErD": ".bt.valid",
    "KQuTz": function (w, z) {
      return w + z;
    },
  };
  if (
    boxPopup["$popup"]
      ["find"](".formzone .formline input")
      ["hasClass"]("focused")
  )
    return !0x1;
  var f =
      domainOnline +
      d["oFXTF"] +
      mixToShare["link"],
    g = mixToShare["title"],
    h = mixToShare["name"];
  if (!formProcessing) {
    ((formProcessing = !0x0), lock());
    var j = boxPopup["$popup"]["find"](
        ".formzone #input-name",
      ),
      k = boxPopup["$popup"]["find"](
        ".formzone #input-email",
      ),
      l = j["val"]()["substr"](0x0, 0x1a),
      m = k["val"]()["substr"](0x0, 0xfe);
    ((l = cleanInputText(l, j)), (m = trim(m)));
    var p = l["split"](" ")["join"](""),
      q = m["toLowerCase"]();
    if (
      "" == p ||
      regexList["classic"]["test"](p)
    )
      invalidField(j);
    else if (
      "" != q &&
      regexList["email"]["test"](q)
    ) {
      (boxPopup["$popup"]
        ["find"](".formzone input")
        ["blur"](),
        blurAll());
      var v = boxPopup["$popup"]["find"](
        d["EeErD"],
      );
      if ((Spinner["add"](v), hasNetwork))
        xhr(
          "POST",
          d["KQuTz"](domainOnline, "ph2/send-mail.php"),
          {
            "expediteur": l,
            "email": m,
            "type": "composition",
            "djName": h,
            "title": g,
            "link": f,
            "src": appDesktop
              ? "electron"
              : "browser",
          },
          function (w) {
            "success" == w["state"]
              ? (Spinner["reset"](),
                v["addClass"]("success"),
                TweenMax["delayedCall"](0.6, function () {
                  var x = {
                    "sEtWE": "link",
                    "rClZv": function (y, z) {
                      return y(z);
                    },
                  };
                  if (
                    d["BClIl"](
                      "jvlLv",
                      "qGWKu",
                    )
                  ) {
                    (unlock(), popupGlobalShare());
                  } else {
                    socialSharing(
                      x["sEtWE"],
                      w || x["rClZv"]($, this),
                    );
                  }
                }))
              : (boxDialog["open"](
                  STR(d["pryap"]),
                  STR("pop.shareErrorTitle"),
                  [STR("bt.ok")],
                  [
                    function () {
                      Spinner["reset"]();
                    },
                  ],
                ),
                (formProcessing = !0x1),
                unlock());
          },
          function (w) {
            ((formProcessing = !0x1),
              boxDialog["open"](
                STR("pop.shareErrorText"),
                STR(d["IwUyG"]),
                [STR("bt.ok")],
                [
                  function () {
                    Spinner["reset"]();
                  },
                ],
              ),
              unlock());
          },
        );
      else
        ((formProcessing = !0x1),
          boxDialog["open"](
            STR("pop.noNetworkText"),
            STR("pop.noNetworkTitle"),
            [STR("bt.ok")],
            [
              function () {
                Spinner["reset"]();
              },
            ],
          ),
          unlock());
    } else invalidField(k);
  }
}
function saveMixDB(c, d, f) {
  var g = { "rNstw": "mix" };
  var h = f || d;
  $["ajax"]({
    "type": "POST",
    "url":
      domainOnline +
      "ph2/save-mix-db.php",
    "data": c,
    "dataType": "json",
    "crossdomain": !0x0,
    "success": function (j) {
      "success" == j["state"]
        ? ((c["online"] = !0x0),
          (c["link"] = j["link"]),
          (c["id"] = j["id"]),
          localMixObject["saveMix"](c),
          delete XHRmemotime["latest"],
          d(),
          saveGA(g["rNstw"], "save_db"))
        : (h(), saveGA("mix", "save_db_failed"));
    },
    "error": function (j) {
      (h(), saveGA("mix", "save_db_error"));
    },
  });
}
function socialSharing(c, d) {
  var f = {
    "DQjTO": "BnUwE",
    "yuGiR": "PBcLZ",
    "eaGaO": "pop.noCoServerText",
    "bGnxM": function (h, i) {
      return h(i);
    },
    "kNkgk": function (h) {
      return h();
    },
    "PMAfJ":
      "pop.noCoShareText",
    "cXhPk": function (h, i) {
      return h + i;
    },
  };
  if (
    (f["kNkgk"](lock),
    deleteFocus(),
    Spinner["add"](d),
    hasNetwork)
  )
    !0x0 === mixToShare["mymix"]
      ? mixToShare["online"]
        ? socialSharingOk(c)
        : saveMixDB(
            mixToShare,
            function () {
              if ("owoBx" !== f["DQjTO"]) {
                (socialSharingOk(c),
                  $(
                    ".boxline .line[data-key='mix-" +
                      mixToShare["link"] +
                      "']",
                  )["removeClass"](
                    "isoffline",
                  ));
              } else {
                (c["preventDefault"](), preventAction(clickReplayMix));
              }
            },
            function () {
              if (f["yuGiR"] !== "lZdMh") {
                (boxDialog["open"](
                  STR(f["eaGaO"]),
                  f["bGnxM"](STR, "pop.noCoServerTitle"),
                  [STR("bt.ok")],
                  [],
                ),
                  Spinner["reset"](),
                  unlock());
              } else {
                isMouseDevice
                  ? boxPopup["$popup"]
                      ["find"](".bt-mini")
                      ["off"]()
                  : $body["off"](
                      evtClick,
                      boxPopup["clickBck"],
                    );
              }
            },
          )
      : socialSharingOk(c);
  else {
    var g = $mixlist["hasClass"]("show")
      ? STR(f["PMAfJ"])
      : f["cXhPk"](
          STR("pop.noCoShareText") + " ",
          STR("pop.noCoShareText2"),
        );
    (boxDialog["open"](
      g,
      STR("pop.noNetworkTitle"),
      [STR("bt.ok")],
      [
        function () {
          Spinner["reset"]();
        },
      ],
    ),
      unlock());
  }
}
function socialSharingOk(g, j) {
  var k = {
    "RsOyy": "bt.ok",
    "LFhsW": "mix/",
    "qDjUP": function (L, M) {
      return L + M;
    },
    "TlHDE": "img/share/visu-share-v",
    "Mvvjw": function (L, M) {
      return L(M);
    },
    "BGpiQ": " #incredibox",
    "lnUHY": "download",
    "zJuGU": function (L, M) {
      return L + M;
    },
    "lgqoq": function (L, M) {
      return L || M;
    },
  };
  var q = mixToShare["name"],
    w = mixToShare["title"],
    x =
      (mixToShare["dedi"],
      mixToShare["date"],
      domainOnline +
        k["LFhsW"] +
        mixToShare["link"]),
    y =
      k["qDjUP"](
        domainOnline + k["TlHDE"],
        app["version"],
      ) + "@2x.png",
    z =
      domainOnline +
      "img/share/visu-share-v" +
      app["version"] +
      ".png",
    A = STR("pop.shareSubject"),
    B = STR(
      "pop.sharePresentMix",
    )
      ["split"]("%{name}")
      ["join"](q)
      ["split"]("%{title}")
      ["join"](w),
    C = STR("pop.shareTextLike"),
    D = k["Mvvjw"](STR, "pop.shareTextBeCool"),
    E =
      k["qDjUP"](
        B + "\n" + x + "\n\n" + C,
        "\n\n---------------------------\n\nApp Store: ",
      ) +
      build["ios"]["url"] +
      "\nPlay Store: " +
      build["and"]["url"] +
      "\nAmazon Store: " +
      build["ama"]["url"],
    F = "#incredibox",
    G = D + k["BGpiQ"],
    H = B + " " + D + " #incredibox";
  if (
    (appBrowserExpo &&
      ((F +=
        " #DesignInspire #hktdc"),
      (G += " #DesignInspire #hktdc"),
      (H += " #DesignInspire #hktdc")),
    "global" != g && Spinner["reset"](),
    k["lnUHY"] == g)
  ) {
    if (appDesktop && hasWorker) popupConvertMix();
    else openURL("https:www.incredibox.com/file/" + mixToShare["link"]);
    (unlock(), saveGA("mix", "export_mp3"));
  } else saveGA("mix", "share", g);
  switch (g) {
    case "mail":
      (trustAppMobile &&
        window["plugins"][
          "socialsharing"
        ]["shareViaEmail"](E, A, null, null, null, [z], J, K),
        isComputer && popupEmail());
      break;
    case "facebook":
      (trustAppMobile &&
        window["plugins"]["socialsharing"][
          "shareViaFacebook"
        ](F, y, x, J, K),
        appBrowser &&
          windowPopup(
            "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(x),
            0x230,
            0x15e,
            !0x0,
          ),
        appDesktop &&
          openURL(
            k["zJuGU"](
              "https://www.facebook.com/sharer/sharer.php?u=",
              k["Mvvjw"](encodeURIComponent, x),
            ),
          ));
      break;
    case "twitter":
      (trustAppMobile &&
        window["plugins"]["socialsharing"][
          "shareViaTwitter"
        ](G, y, x, J, K),
        appBrowser &&
          windowPopup(
            "https://twitter.com/intent/tweet?text=" +
              encodeURIComponent(G) +
              "&url=" +
              encodeURIComponent(x) +
              "&hashtags=musicApp,beatbox,pumpItUp&related=incredibox_%3AThe%20Incredibox%20official%20Twitter%20account!",
            0x230,
            0x15e,
            !0x0,
          ),
        appDesktop &&
          openURL(
            "https://twitter.com/intent/tweet?text=" +
              k["Mvvjw"](encodeURIComponent, G) +
              "&url=" +
              encodeURIComponent(x) +
              "&hashtags=musicApp,beatbox,pumpItUp&related=incredibox_%3AThe%20Incredibox%20official%20Twitter%20account!",
          ));
      break;
    case "clipboard":
      appDesktop
        ? copyToClipboardElectron(x, I)
        : trustAppMobile ||
          (k["lgqoq"](appBrowser, isComputer) &&
            (copyToClipboard(x), I(x)));
      break;
    case "global":
      trustAppMobile
        ? (window["plugins"]["socialsharing"][
            "share"
          ](H, A, y, x, J, K),
          (isiPad || isiPadPro) &&
            (window["plugins"]["socialsharing"][
              "iPadPopupCoordinates"
            ] = function () {
              var L = j[0x0]["getBoundingClientRect"]();
              return (
                L["left"] +
                "," +
                L["top"] +
                "," +
                L["width"] +
                "," +
                L["height"]
              );
            }))
        : isComputer &&
          (popupGlobalShare(), Spinner["reset"]());
  }
  function I(L) {
    if (appBrowser) {
      var M =
        "<div class='selectarea'>" +
        L["replace"]("https://www.", "") +
        "</div>";
      boxDialog["open"](
        M + "Link copied to your clipboard!",
        "&#128279; Mix link",
        [STR(k["RsOyy"])],
        [],
      );
    } else
      boxDialog["open"](
        STR("pop.shareClipboard"),
        STR("pop.infoTitle"),
        [STR("bt.ok")],
        [],
      );
    (J(), unlock());
  }
  function J() {
    (Spinner["reset"](), unlock());
  }
  function K() {
    (Spinner["reset"](), unlock());
  }
}
function copyToClipboardElectron(c, d) {
  (_electron["clipboard"]["writeText"](c), d());
}
function sendFeedback() {
  var c = {
    "piDSA": function (j, k, l) {
      return j(k, l);
    },
    "eZlKA": function (j, k) {
      return j + k;
    },
    "rfOcO": "<br>System : ",
    "afLEa": "<br>----------",
    "MNpmI": function (j, k) {
      return j + k;
    },
    "DIcyg": "?subject=",
  };
  c["piDSA"](
    saveGA,
    "share",
    "click_feedback",
  );
  var d = "feedback@incredibox.com",
    f = "App feedback (" + machine["deviceModel"] + ")",
    g = "<br><br>----------";
  if (
    ((g += c["eZlKA"](
      "<br>From : " + ucwords(target) + " - ",
      "undefined" != typeof app
        ? app["name"] +
            " - v" +
            app["version"]
        : "index",
    )),
    (g +=
      "<br>Version : " +
      build["getInfo"]()["version"]),
    (g += "<br>DJ Name : " + user["djname"]),
    (g += "<br>Guid : " + user["guid"]),
    (g +=
      "<br>Lang : " +
      user["lang"] +
      " (" +
      currentLanguage +
      ")"),
    (g +=
      "<br>Machine : " +
      machine["uuid"] +
      (trustAppMobile
        ? " - " + device["serial"]
        : "")),
    (g +=
      c["eZlKA"](
        "<br>Device : " +
          machine["deviceModel"] +
          " - " +
          screen["width"] +
          "x",
        screen["height"],
      ) +
      " - " +
      (window[
        "devicePixelRatio"
      ] || 0x1)),
    (g +=
      c["rfOcO"] +
      machine["osName"] +
      " - " +
      machine["osVersion"] +
      (appDesktop
        ? c["eZlKA"](
            " - ",
            _electron["os"]["arch"](),
          )
        : "")),
    (g +=
      "<br>WV : " +
      machine["browserFullVersion"]),
    (g +=
      "<br>Anime - Asset  : " +
      (isAnimeHD ? "HD" : "LD") +
      " - " +
      (isAssetHD ? "HD" : "LD")),
    (g += "<br>Evt : " + evtClick),
    (g +=
      "<br>SpRate : " +
      (notnull(contextAudio)
        ? contextAudio["sampleRate"] +
          (notnull(contextAudio["baseLatency"])
            ? " - " +
              contextAudio["baseLatency"]
            : "")
        : "")),
    trustAppMobile)
  )
    ((g += c["afLEa"]),
      (g +=
        "<br>App.device : " +
        device["modelname"] +
        " - " +
        device["manufacturer"]),
      (g +=
        c["MNpmI"](
          "<br>App.system : " + device["platform"],
          " - ",
        ) + device["version"]),
      window["plugins"]["socialsharing"][
        "shareViaEmail"
      ](
        "<br><br><br><i>" + g + "</i>",
        f,
        d,
        null,
        null,
        [],
      ));
  else {
    g = g["replace"](/<br>/g, "\r\n");
    var h =
      "mailto:" +
      d +
      c["DIcyg"] +
      f +
      "&body=" +
      encodeURIComponent(g);
    appDesktop
      ? _electron["shell"]["openExternal"](h)
      : (window["location"]["href"] = h);
  }
}
var systemLanguage,
  defaultLanguage = appSQ
    ? "fr"
    : appCN
      ? "zh-CN"
      : "en-US",
  currentLanguage = defaultLanguage,
  languageListe = { "en-US": "English" };
function checkLanguageCode(c) {
  var d = {
    "qAnMd": "fr-",
    "QFzdg": "it-",
    "OVYni": "zh-CN",
    "VphPs": "en-US",
  };
  var f = c["toLowerCase"]();
  return f["indexOf"]("en-") > -0x1
    ? "en-US"
    : f["indexOf"]("pt-") > -0x1
      ? "pt-BR"
      : f["indexOf"](d["qAnMd"]) > -0x1
        ? "fr"
        : f["indexOf"]("es-") > -0x1
          ? "es"
          : f["indexOf"](d["QFzdg"]) > -0x1
            ? "it"
            : f["indexOf"]("de-") > -0x1
              ? "de"
              : "zh-hant" == f ||
                  "zh-hk" == f ||
                  "zh-tw" == f
                ? "zh-TW"
                : "zh-hans" == f || "zh-cn" == f
                  ? d["OVYni"]
                  : "en" == f
                    ? d["VphPs"]
                    : "pt" == f
                      ? "pt-BR"
                      : "zh" == f
                        ? "zh-CN"
                        : "hi" == f
                          ? "hi-IN"
                          : "bn" == f
                            ? "bn-IN"
                            : "ta" == f
                              ? "ta-IN"
                              : "te" == f
                                ? "te-IN"
                                : "nb" == f || "nn" == f
                                  ? "no"
                                  : c;
}
function createBtLanguage() {
  var c = { "XmDMK": "\"><div class=\"txt\">" };
  var d = "";
  for (var f in languageListe) {
    d +=
      "<div class=\"bt-mini soft\" id=\"bt-lang-" +
      f +
      c["XmDMK"] +
      languageListe[f] +
      "</div><div class=\"hitzone\"></div></div>";
  }
  $("#pop-language .box-lang")["append"](d);
}
function debugLanguage() {
  document["addEventListener"](
    "keyup",
    function (c) {
      var d =
        c["key"][
          "toLowerCase"
        ]();
      if ("a" == d || "z" == d) {
        var f =
          Object["keys"](languageListe)[
            "indexOf"
          ](currentLanguage);
        "a" == d ? f-- : "z" == d && f++;
        var g = Object["keys"](languageListe);
        (f > g["length"] - 0x1 && (f = 0x0),
          f < 0x0 && (f = g["length"] - 0x1),
          loadLanguage(changeDomTxt, g[f]));
      }
    },
  );
}
function changeDomTxt() {
  var c = {
    "riBHW": "#pop-param .tab#tab-setting",
    "kSayO": function (k, l) {
      return k(l);
    },
    "dGMOp": function (k, l) {
      return k(l);
    },
    "TYNbk":
      "#home .bt#home-bt-list .txt",
    "AzMpp": "%{mix_total}",
    "cgfJN": "#game #box-bt1 #bt-stop .txt",
    "UKagX": "txt.selectVersion",
  };
  var d = translateObj["trad"];
  if (
    ($("#pop-info .tab#tab-tuto")["html"](
      d["bt"]["tuto"],
    ),
    $(
      "#pop-info .tuto1 .txt",
    )["html"](d["txt"]["tuto1"]),
    $(
      "#pop-info .tuto2 .txt",
    )["html"](
      d["txt"]["tuto2"],
    ),
    $("#pop-info .tuto3 .txt")["html"](
      d["txt"]["tuto3"],
    ),
    $("#pop-info .tuto4 .txt")["html"](
      d["txt"]["tuto4"],
    ),
    $(
      "#pop-info .tuto5 .txt",
    )["html"](d["txt"]["tuto5"]),
    $(
      "#pop-info .tab#tab-credit",
    )["html"](d["bt"]["credit"]),
    $("#pop-info #pop-credit #copy")["html"](
      d["txt"]["copyright"],
    ),
    $(
      "#pop-info #pop-credit #team",
    )["html"](
      "<div class='box-team'>Allan Durand<br>Romain Delambily<br>Incredible Polo</div><div class='box-team'>" +
        d["txt"]["team"] +
        "</div>",
    ),
    $("#pop-info #pop-credit .title")["html"](
      d["txt"]["stayTuned"],
    ),
    $("#pop-info #pop-credit #bt-feedback .txt")["html"](
      d["bt"]["feedback"],
    ),
    $("#pop-info #pop-credit #bt-rating .txt")["html"](
      d["bt"]["rate"],
    ),
    $("#pop-info #pop-credit #bt-privacy .txt")["html"](
      d["bt"]["privacy"],
    ),
    $("#pop-info .tab#tab-follow")["html"](
      d["bt"]["follow"],
    ),
    $(
      "#pop-info #pop-follow .title#git",
    )["html"](d["bt"]["git"]),
    $("#pop-info #pop-follow .title#shop")["html"](
      d["txt"]["visitShop"],
    ),
    $("#pop-param .tab#tab-language")["html"](
      d["txt"]["language"],
    ),
    $(c["riBHW"])["html"](
      d["bt"]["param"],
    ),
    $("#pop-param #pop-setting #param-dark .label")["html"](
      d["txt"]["modeDark"],
    ),
    $(
      "#pop-param #pop-setting #param-safe .label",
    )["html"](d["txt"]["modeSafe"]),
    c["kSayO"]($, "#pop-param #pop-setting #param-reset .label")[
      "html"
    ](d["txt"]["resetBonus"]),
    c["dGMOp"]($, "#pop-param #pop-setting #param-reset .bt-mini .txt")[
      "html"
    ](d["bt"]["reset"]),
    $("#pop-param #pop-setting #param-recover .label")["html"](
      d["txt"]["recoverAllMix"],
    ),
    $(
      "#pop-param #pop-setting #param-recover .bt-mini .txt",
    )["html"](d["bt"]["recover"]),
    $("#pp-box #bt-ppaccept .txt")["html"](
      d["bt"]["accept"],
    ),
    $("#pp-box #bt-pprefuse .txt")["html"](
      d["bt"]["refuse"],
    ),
    pageApp)
  ) {
    if (
      ($(
        "#home .bt#home-bt-switch .txt",
      )["html"](d["bt"]["version"]),
      $(c["TYNbk"])["html"](
        appBrowser
          ? d["bt"]["myMix"]
          : d["bt"]["mixList"],
      ),
      $("#mixlist .tab#tab-mixlist .txt")["html"](
        d["bt"]["myMix"],
      ),
      $("#mixlist .tab#tab-top50 .txt")["html"](
        d["bt"]["top50"],
      ),
      $(
        "#mixlist .tab#tab-latest .txt",
      )["html"](d["bt"]["latest"]),
      $(
        "#mixlist .tab#tab-search .txt",
      )["html"](d["bt"]["search"]),
      $(
        "#mixlist #searchbox #input-search",
      )["attr"](
        "placeholder",
        d["txt"]["inputSearch"],
      ),
      $("#mixlist #searchbox #input-search")["val"](""),
      (lastSearch = ""),
      cleanListSearch(),
      $("#mixlist .tab-filter #bt-name .txt")["html"](
        d["bt"]["djname"],
      ),
      $("#mixlist .tab-filter #bt-title .txt")["html"](
        d["bt"]["mixtitle"],
      ),
      $("#mixlist .tab-filter #bt-dedi .txt")["html"](
        d["txt"]["dedicatedTo"]
          ["split"]("%{name}")
          ["join"](""),
      ),
      $("#mixlist .tab-filter #bt-day .txt")["html"](
        d["bt"]["day"],
      ),
      $("#mixlist .tab-filter #bt-week .txt")["html"](
        d["bt"]["week"],
      ),
      $("#mixlist .tab-filter #bt-month .txt")["html"](
        d["bt"]["month"],
      ),
      $("#mixlist .tab-filter #bt-year .txt")["html"](
        d["bt"]["year"],
      ),
      $("#mixlist .scroll:not(#list-mymix) .infoListmix")["html"](
        d["txt"]["top50Info"],
      ),
      totalNumberMix > 0x0
        ? $("#mixlist #list-latest .boxinfo")["html"](
            d["txt"][
              "latestMixInfo"
            ]
              ["replace"](
                c["AzMpp"],
                numberSpaced(totalNumberMix),
              )
              ["replace"](
                "%{version_name}",
                app["name"],
              ),
          )
        : $("#mixlist #list-latest .boxinfo")["html"](
            d["txt"]["latestMixInfo"][
              "split"
            ]("<br>")[0x0],
          ),
      $(
        "#mixlist #list-day .boxinfo",
      )["html"](
        d["txt"]["top50Info"],
      ),
      $(
        "#mixlist #list-week .boxinfo",
      )["html"](
        d["txt"]["top50Info"],
      ),
      $(
        "#mixlist #list-month .boxinfo",
      )["html"](
        d["txt"]["top50Info"],
      ),
      $("#mixlist #list-year .boxinfo")["html"](
        d["txt"]["top50Info"],
      ),
      $("#mixlist .box-info .offline .txt")["html"](
        d["txt"]["offline"],
      ),
      $("#watch-info #bt-save .txt")["html"](
        d["bt"]["save"],
      ),
      $("#watch-info .offline .txt")["html"](
        d["txt"]["offline"],
      ),
      notnull(localMixObject))
    ) {
      var f =
        0x0 ==
        localMixObject["getMixlist"]()["length"]
          ? STR("txt.mixlistEmpty")
          : STR("txt.mixlistInfo");
      $("#list-mymix .boxinfo", $poplist)["html"](f);
    }
    ($("#watch-info .date, .box-info .date")["each"](function () {
      if (
        $(this)["attr"](
          "data-date",
        )
      ) {
        var k = $(this)["attr"](
          "data-date",
        );
        $(this)["html"](getStringDate(k));
      }
    }),
      $("#pop-album .text")["html"](
        d["txt"]["prezAlbum"],
      ),
      $(
        "#pop-album #bt-album .txt",
      )["html"](d["bt"]["listenAlbum"]),
      $("#pop-switch .title")["html"](
        d["txt"][
          "enjoyVersion"
        ],
      ),
      $(c["cgfJN"])["html"](
        d["bt"]["menuRestart"],
      ),
      $(
        "#game #box-bt1 #bt-random .txt",
      )["html"](d["bt"]["menuRandom"]),
      $("#game #box-bt1 #bt-record .txt")["html"](
        d["bt"]["menuRecord"],
      ));
  } else
    ($("#page-splash #sp-baseline")["html"](
      STR("txt.baseline"),
    ),
      $("#page-splash #sp-text")["html"](
        c["dGMOp"](STR, "txt.useHeadphones"),
      ),
      $("#page-splash #sp-text")["html"](
        STR(c["UKagX"]),
      ));
  if (
    (notnull(boxPopup) &&
      boxPopup["isOpen"]() &&
      boxPopup["refresh"](),
    appDesktop)
  )
    for (var g in _electron["app"]["textlist"]) {
      var h = g["split"]("."),
        j = d[h[0x0]][h[0x1]];
      _electron["app"]["textlist"][
        g
      ] = j;
    }
}
function loadLanguage(c, d) {
  var f = {
    "qZQyA": function (k, l) {
      return k + l;
    },
    "IRKqU": function (k, l) {
      return k(l);
    },
    "OwVeX": "load_success",
    "PrdJc": function (k, l) {
      return k != l;
    },
  };
  var g =
    notnull(d) && notnull(languageListe[d])
      ? d
      : notnull(user["lang"]) &&
          f["PrdJc"]("", user["lang"])
        ? user["lang"]
        : f["PrdJc"](
              "",
              machine["language"],
            )
          ? machine["language"]
          : defaultLanguage;
  (appBrowser &&
    (g =
      null != getParameterByName("lang")
        ? getParameterByName("lang")
        : defaultLanguage),
    (g = checkLanguageCode(g)),
    isnull(languageListe[g]) && (g = defaultLanguage),
    isnull(d) &&
      "" == user["lang"] &&
      notnull(
        _electron["app"][
          "getLocale"
        ](),
      ) &&
      (g = checkLanguageCode(
        _electron["app"]["getLocale"](),
      )));
  $(f["qZQyA"]("#pop-language .box-lang .bt-mini#bt-lang-", g))[
    "addClass"
  ]("active");
  notnull(translateObj) &&
    $("body")[
      "removeClass"
    ]("lang-" + currentLanguage);
  var h = new XMLHttpRequest();
  function j() {
    return (
      setUserInfo({ "lang": defaultLanguage }),
      boxDialog["open"](
        "Impossible to load language settings. Please reload or force to quit the app then retry.",
        "ERROR",
        ["Reload"],
        [gotoAppUrl],
        !0x0,
      ),
      removeFadeAll(),
      saveGA("language", "load_failed", g),
      !0x1
    );
  }
  (h["addEventListener"](
    "load",
    function () {
      ((translateObj = jsonDecode(
        this["responseText"],
      )),
        setUserInfo({ "lang": (currentLanguage = g) }),
        $("body")["addClass"](
          f["qZQyA"]("lang-", currentLanguage),
        ),
        f["IRKqU"](isnull, c) || c());
      saveGA(
        "language",
        f["OwVeX"],
        currentLanguage,
      );
    },
    !0x1,
  ),
    h["addEventListener"](
      "error",
      j,
      !0x1,
    ),
    h["addEventListener"]("abort", j, !0x1),
    h["open"](
      "GET",
      "./lang/" + g + ".json",
    ),
    h["send"]());
}
function clickBtLang(c) {
  var d = $(c["currentTarget"]),
    f = d["attr"]("id")["replace"](
      "bt-lang-",
      "",
    );
  d["hasClass"]("active") ||
    ($(
      "#pop-language .box-lang .bt-mini",
    )["removeClass"]("active"),
    d["addClass"]("active"),
    loadLanguage(changeDomTxt, f));
}
function STR(c) {
  for (
    var d = c["split"]("."),
      f = translateObj["trad"],
      g = 0x0,
      h = d["length"];
    g < h;
    g++
  ) {
    var j = d[g];
    if (!(j in f)) return;
    f = f[j];
  }
  return f;
}
var CloudSync = function () {
    return (
      (this["sync"] = nada),
      (this["save"] = nada),
      (this["remove"] = nada),
      this
    );
  },
  LocalStorage = function () {
    var c = {
      "BXmLB": function (f, g) {
        return f + g;
      },
      "bchqu":
        "LS | --------------------------",
      "ODbSn": function (f, g) {
        return f + g;
      },
      "hfNzp": "restore-all-mix",
      "cRRBJ": "POST",
    };
    var d = this;
    return (
      (this["setItem"] = function (f, g) {
        if ("kqmeb" === "KYRKq") {
          (Be(), Me(be, ge), Ie());
        } else {
          window["localStorage"]["setItem"](f, g);
        }
      }),
      (this["getItem"] = function (f) {
        return window["localStorage"][
          "getItem"
        ](f);
      }),
      (this["getAllItem"] = function () {
        return window["localStorage"];
      }),
      (this["removeItem"] = function (f) {
        window["localStorage"][
          "removeItem"
        ](f);
      }),
      (this["clear"] = function () {
        window["localStorage"][
          "clear"
        ]();
      }),
      (this["weight"] = function () {
        var f,
          g,
          h = window["localStorage"],
          j = 0x0,
          k = "LS | --------------------------\n";
        for (g in h)
          ((j += f =
            0x2 *
            (h[g]["length"] + g["length"])),
            (k +=
              c["BXmLB"](
                "LS | " +
                  g["substr"](0x0, 0x32) +
                  " = ",
                (f / 0x400)["toFixed"](0x2),
              ) + " KB\n"));
        return (
          (k += c["BXmLB"](
            "LS | Total = " +
              (j / 0x400)["toFixed"](0x2),
            " KB\n",
          )),
          (k += c["bchqu"])
        );
      }),
      (this["restoreUUID"] = function () {
        if (!appBrowser) {
          var f = d["getAllItem"](),
            g = getListUUID();
          for (var h in f)
            if (
              -0x1 != h["indexOf"]("mix-")
            ) {
              var j = jsonDecode(f[h]);
              notnull(j["uuid"]) &&
                d["setItem"](
                  c["ODbSn"](
                    "uuid-",
                    j["uuid"],
                  ),
                );
            }
          var k = getListUUID();
          uniqueBetweenArray(g, k)["length"] > 0x0 &&
            storage["removeItem"](
              c["hfNzp"],
            );
        }
      }),
      (this["restoreAllMix"] = function (
        f,
        g,
      ) {
        var h = { "MkBhU": "mix" };
        var j = g || nada;
        (!0x0 === f &&
          storage["removeItem"]("restore-all-mix"),
          !appBrowser &&
            hasNetwork &&
            isnull(
              storage["getItem"]("restore-all-mix"),
            ) &&
            $["ajax"]({
              "type": c["cRRBJ"],
              "url": domainOnline + "ph2/get-all-mix-db.php",
              "data": {
                "uuid": jsonEncode(getListUUID()),
              },
              "dataType": "json",
              "crossdomain": !0x0,
              "success": function (k) {
                if ("success" == k["state"]) {
                  var l = k["list"];
                  if (l["length"] > 0x0)
                    for (
                      var m = 0x0, p = l["length"];
                      m < p;
                      m++
                    ) {
                      if (
                        "ZunsY" === "ZunsY"
                      ) {
                        var q = jsonDecode(l[m]);
                        ((q["online"] = !0x0),
                          (q["mymix"] = !0x0),
                          localMixObject["saveMix"](q));
                      } else {
                        ((f = !0x0), (m = getTime()), u["stop"]());
                      }
                    }
                  (j({
                    "msg": "ok",
                    "nb": l["length"],
                  }),
                    d["setItem"](
                      "restore-all-mix",
                      "ok",
                    ),
                    saveGA(
                      h["MkBhU"],
                      "get_all_db",
                    ));
                } else
                  (j({ "msg": "bug" }),
                    saveGA("mix", "get_all_db_failed"));
              },
              "error": function (k) {
                (j({ "msg": "error" }),
                  saveGA("mix", "get_all_db_error"));
              },
            }));
      }),
      (this["init"] = function () {
        (d["restoreUUID"](),
          d["restoreAllMix"]());
      }),
      this
    );
  },
  LocalMixObject = function () {
    var c = {
      "rDAnI": "mix-",
      "yggLg": "ZmcmV",
      "chuNj": function (f, g) {
        return f(g);
      },
      "DqsYH": function (f) {
        return f();
      },
    };
    var d = this;
    ((this["saveMix"] = function (f, g, h) {
      var j = !!notnull(g) && g,
        k = !notnull(h) || h;
      if (notnull(f)) {
        var l =
          -0x1 ==
          f["link"]["indexOf"](
            c["rDAnI"],
          )
            ? "mix-" + f["link"]
            : f["link"];
        l = j
          ? l["replace"]("mix-", "fav-")
          : l;
        var m = jsonEncode(f);
        return (
          storage["setItem"](l, m),
          k && cloud["save"](l, m),
          !0x0
        );
      }
      return !0x1;
    }),
      (this["deleteMix"] = function (f) {
        return (
          !!notnull(storage["getItem"](f)) &&
          (storage["removeItem"](f),
          cloud["remove"](f),
          !0x0)
        );
      }),
      (this["deleteMixById"] = function (
        f,
      ) {
        var g,
          h = d["getAllMix"](!0x0),
          j = d["getAllMix"](!0x0, !0x0);
        for (g in h)
          h[g]["id"] == f &&
            (d["deleteMix"](
              "mix-" + h[g]["link"],
            ),
            d["deleteMix"](
              "fav-" + h[g]["link"],
            ));
        for (g in j)
          j[g]["id"] == f &&
            (d["deleteMix"](
              "fav-" + j[g]["link"],
            ),
            d["deleteMix"](
              "mix-" + j[g]["link"],
            ));
      }),
      (this["getMix"] = function (f) {
        return (
          !!notnull(storage["getItem"](f)) &&
          jsonDecode(storage["getItem"](f))
        );
      }),
      (this["getAllMix"] = function (f, g) {
        var h = !!notnull(f) && f,
          j = !!notnull(g) && g,
          k = [],
          l = storage["getAllItem"](),
          m = j ? "fav-" : "mix-";
        for (var p in l)
          -0x1 != p["indexOf"](m) &&
            ((h &&
              -0x1 ==
                p["indexOf"](
                  "v" + app["version"],
                ) &&
              -0x1 ==
                p["indexOf"](
                  "-IOSV" + app["version"],
                )) ||
              k["push"](jsonDecode(l[p])));
        return k;
      }),
      (this["getMixlist"] = function () {
        var f = d["getAllMix"](!0x0, !0x1);
        return d["sortArrayMix"](f);
      }),
      (this["getFavlist"] = function () {
        var f = d["getAllMix"](!0x0, !0x0);
        return d["sortArrayMix"](f);
      }),
      (this["sortArrayMix"] = function (
        f,
        g,
      ) {
        var h = {
          "BFwUB": "later",
          "qeAWP": function (i, j, k, l) {
            return i(j, k, l);
          },
        };
        if ("TxgSf" === "TxgSf") {
          return (
            f["sort"](function (i, j) {
              return j["date"] > i["date"]
                ? 0x1
                : j["date"] < i["date"]
                  ? -0x1
                  : 0x0;
            }),
            !0x0 === g && (f = f["reverse"]()),
            f
          );
        } else {
          if (0x1 == g)
            (storage["setItem"](
              i,
              "false:0",
            ),
              saveGA(
                "popup",
                "rate_app",
                "no",
              ));
          else if (0x2 == g)
            (storage["removeItem"](i),
              saveGA(
                "popup",
                "rate_app",
                h["BFwUB"],
              ));
          else {
            (storage["removeItem"](i),
              h["qeAWP"](
                saveGA,
                "popup",
                "rate_app",
                "ok",
              ),
              openURL(
                isIOS || (appDesktop && isOSX)
                  ? build["getInfo"]()[
                      "urlRate"
                    ]
                  : build["getInfo"]()[
                      "url"
                    ],
              ));
          }
          f();
        }
      }),
      (this["getLastMix"] = function () {
        var f = d["getAllMix"](!0x1),
          g = f["length"];
        return g > 0x0 ? f[g - 0x1] : null;
      }),
      (this["getLastDjName"] = function () {
        var f = d["getLastMix"]();
        return notnull(f) ? f["name"] : "";
      }),
      (this["deleteAllMix"] = function () {
        var f = storage["getAllItem"]();
        for (var g in f)
          (-0x1 == g["indexOf"]("mix-") &&
            -0x1 == g["indexOf"]("fav-")) ||
            storage["removeItem"](g);
      }),
      (this["getStatMixOnline"] = function (f) {
        var g = {
          "mrinH": function (p, q) {
            return p === q;
          },
          "TnfSI": "GvZBN",
          "PoAAL": function (p, q) {
            return p(q);
          },
        };
        for (
          var h = d["getMixlist"](),
            j = h["length"],
            k = [],
            l = 0x0;
          l < j;
          l++
        ) {
          var m = h[l];
          m["online"] &&
            notnull(m["id"]) &&
            k["push"](parseInt(m["id"]));
        }
        k["length"] > 0x0
          ? xhr(
              "POST",
              domainOnline + "ph2/get-stat-mix.php",
              { "tabid": jsonEncode(k) },
              function (q) {
                if ("success" == q["state"]) {
                  if (
                    g["mrinH"](
                      g["TnfSI"],
                      "GvZBN",
                    )
                  ) {
                    XHRmemotime["mymix"] = new Date();
                    for (
                      var v = q["list"],
                        w = [],
                        x = 0x0,
                        y = v["length"];
                      x < y;
                      x++
                    ) {
                      var z = g["PoAAL"](jsonDecode, v[x]);
                      w["push"](parseInt(z["id"]));
                      var A = d["getMix"](
                        "mix-" + z["link"],
                      );
                      ((A["id"] = z["id"]),
                        (A["newnbview"] =
                          z["nbview"]),
                        (A["newnblike"] =
                          z["nblike"]),
                        d["saveMix"](A));
                    }
                    if (
                      w["length"] <
                      k["length"]
                    ) {
                      var B = uniqueBetweenArray(w, k);
                      for (var C of B)
                        d[
                          "deleteMixById"
                        ](C);
                    }
                    void 0x0 !== f && f();
                  } else {
                    var E = {},
                      F =
                        (window["location"][
                          "href"
                        ]["replace"](
                          /[?&]+([^=&]+)=([^&]*)/gi,
                          function (G, H, I) {
                            E[H] = I;
                          },
                        ),
                        null);
                    return (d in E && (F = E[d]), F);
                  }
                }
              },
              function (p) {},
            )
          : void 0x0 !== f && f();
      }),
      (this["getStatFavOnline"] = function (f) {
        if (c["yggLg"] !== c["yggLg"]) {
          var p = $(this);
          focusList["push"]({
            "toFocus": p,
            "onEnter": function () {
              p["trigger"](
                evtPress["split"](" ")[0x0],
              )["trigger"](
                evtPressEnd["split"](" ")[0x0],
              );
            },
          });
        } else {
          for (
            var g = d["getFavlist"](),
              h = g["length"],
              j = [],
              k = 0x0;
            k < h;
            k++
          ) {
            var l = g[k];
            (l["mymix"] && !l["online"]) ||
              !notnull(l["id"]) ||
              j["push"](parseInt(l["id"]));
          }
          j["length"] > 0x0
            ? xhr(
                "POST",
                domainOnline + "ph2/get-stat-mix.php",
                {
                  "tabid": c["chuNj"](
                    jsonEncode,
                    j,
                  ),
                },
                function (q) {
                  if ("success" == q["state"]) {
                    XHRmemotime["myfav"] = new Date();
                    for (
                      var v = q["list"],
                        w = [],
                        x = 0x0,
                        y = v["length"];
                      x < y;
                      x++
                    ) {
                      var z = jsonDecode(v[x]);
                      w["push"](parseInt(z["id"]));
                      var A = d["getMix"](
                        "fav-" + z["link"],
                      );
                      ((A["id"] = z["id"]),
                        (A["nbview"] =
                          z["nbview"]),
                        (A["nblike"] =
                          z["nblike"]),
                        d["saveMix"](A, !0x0));
                    }
                    if (
                      w["length"] <
                      j["length"]
                    ) {
                      var B = uniqueBetweenArray(w, j);
                      for (var C of B) d["deleteMixById"](C);
                    }
                    void 0x0 !== f && f();
                  }
                },
                function (p) {},
              )
            : void 0x0 !== f && c["DqsYH"](f);
        }
      }));
  },
  PoloObject = function (a0, a1, a2, a3, a4, a5) {
    var a6 = {
      "llqFo": function (bL, bM) {
        return bL * bM;
      },
      "bGYjm": "IjcYV",
      "eooDj": function (bL, bM) {
        return bL === bM;
      },
      "bcgxO": "tTdXo",
      "kCWjy": function (bL, bM) {
        return bL + bM;
      },
      "CyqWH": "mute",
      "KjKEu": function (bL, bM) {
        return bL || bM;
      },
      "dTRbl": function (bL, bM) {
        return bL !== bM;
      },
      "WntrO": function (bL, bM) {
        return bL + bM;
      },
      "hptzN": "-popup-bonus-next",
      "vLWwM": "gWHtm",
      "ATrTG": function (bL) {
        return bL();
      },
      "KDSxj": function (bL, bM) {
        return bL(bM);
      },
      "tydKj": function (bL, bM) {
        return bL <= bM;
      },
      "IiZGa": function (bL, bM) {
        return bL - bM;
      },
      "LomCF": function (bL, bM) {
        return bL * bM;
      },
      "CokeD": "normal",
      "yBjmR": function (bL, bM) {
        return bL < bM;
      },
      "OQOsC": function (bL, bM) {
        return bL == bM;
      },
      "PpoRe": "veRiz",
      "SoHWl": "EfTue",
      "jHEoY": function (bL, bM) {
        return bL == bM;
      },
      "JhOdG": "light",
    };
    this["sound"] = new SoundObject(
      a2,
      "polo" + a0,
    );
    var a7 = this,
      a8 = $("#polo" + a0, a1)["css"]({
        "left": a4 + 0x14 + "px",
        "top": a5 + "px",
      }),
      a9 = $("<div class=\"zone\"><div class=\"loader\"><div class=\"bar\"></div></div></div>"),
      aa = $(".loader", a9),
      ab = $(".bar", a9),
      ac = !0x1;
    ($boxLoaderPolo["append"](a9),
      a9["css"]({
        "left": a4 + 0x14 + "px",
      }));
    var ad,
      af,
      ag,
      ah,
      ai,
      aj,
      ak,
      al,
      am,
      an,
      ao,
      ap,
      aq,
      ar,
      as,
      at,
      au,
      av,
      aw,
      ax,
      ay,
      az,
      aA,
      aB,
      aC,
      aD,
      aE = a0,
      aF = a3,
      aG = "",
      aH = "normal",
      aI = !0x1,
      aJ = spritePolo,
      aK = bt,
      aL = 0.5,
      aM = 0.3,
      aN = 0x0,
      aO = !0x1,
      aP =
        "hd" == animeSize
          ? 0x2
          : "mini" == animeSize
            ? 0.6
            : 0x1,
      aQ = "hd" == animeSize ? 0x2 : 0x1,
      aR = 0x190 * aQ,
      aS = 0x28 * aQ,
      aT = 0x3c * aQ,
      aU = a8["find"](".ctrl");
    ((this["$btcMute"] = a8["find"](
      ".icon-game-bt-mute",
    )),
      (this["$btcSolo"] = a8["find"](
        ".icon-game-bt-solo",
      )),
      (this["$btcStop"] = a8["find"](
        ".icon-game-bt-delete",
      )),
      (this["posX"] = a4 * aQ),
      (this["posY"] = aR),
      (this["pictoHoverId"] = null),
      (this["reinit"] = function () {
        (aY(),
          a7["draw"](),
          (aO = !0x1),
          (a7["pictoHoverId"] = null),
          (ai = aj = ak = al = am = an = ao = 0x0),
          (aG = ap = aq = ar = as = at = null),
          (au = av = aw = ax = ay = az = aA = aB = !0x1));
      }),
      (this["setPosition"] = function () {
        ((ad = a1["offset"]()["left"]),
          (af = a1["offset"]()["top"]),
          (ah =
            $incredibox["offset"]()["top"] +
            ($incredibox["outerHeight"]() - 0xfc) * stageScale),
          (ag = {
            "px":
              a8["offset"]()["left"],
            "py":
              a8["offset"]()["top"],
            "width":
              a6["llqFo"](
                a8["outerWidth"](),
                stageScale,
              ) * poloScale,
            "height":
              a8["outerHeight"]() *
              stageScale *
              poloScale,
          }));
      }),
      (this["getId"] = function () {
        return aE;
      }),
      (this["getPicto"] = function () {
        return ap;
      }),
      (this["getAssetId"] = function () {
        return aq;
      }),
      (this["getMoment"] = function () {
        if ("sfacl" !== "sfacl") {
          (a0["preventDefault"](),
            redirectTo("tumblr"));
        } else {
          return am;
        }
      }),
      (this["getLoop"] = function () {
        return an;
      }),
      (this["getEnabled"] = function () {
        if ("JRLhI" === "aqGQu") {
          ((translateObj = jsonDecode(
            this["responseText"],
          )),
            setUserInfo({ "lang": (currentLanguage = a2) }),
            $("body")["addClass"](
              "lang-" + currentLanguage,
            ),
            isnull(a0) || a0());
          saveGA(
            "language",
            "load_success",
            currentLanguage,
          );
        } else {
          return av;
        }
      }),
      (this["getBusy"] = function () {
        if ("IjcYV" === a6["bGYjm"]) {
          return aw;
        } else {
          (a0["preventDefault"](), preventAction(clickSaveMix));
        }
      }),
      (this["getHover"] = function () {
        var bL = {
          "gNUWS": function (bM, bN) {
            return a6["eooDj"](bM, bN);
          },
        };
        if ("tTdXo" === a6["bcgxO"]) {
          return aO;
        } else {
          ((a0 =
            -0x1 == a0["indexOf"]("/")
              ? a0["split"]("-")["join"](
                  "/",
                )
              : a0),
            (a1 =
              -0x1 == a1["indexOf"]("/")
                ? a1["split"]("-")["join"](
                    "/",
                  )
                : a1));
          var bN = new Date(a0),
            bO = timeConversion(
              new Date(a1)["getTime"]() -
                bN["getTime"](),
            );
          return bL["gNUWS"](!0x1, bO)
            ? getStringDate(a0)
            : bO;
        }
      }),
      (this["getMode"] = function () {
        return aH;
      }),
      (this["getDeleting"] = function () {
        return ay;
      }),
      (this["getPlaying"] = function () {
        return ax;
      }),
      (this["getDiv"] = function () {
        var bL = {
          "mFwCS": ", 1)",
          "EJZhQ": function (bM, bN) {
            return bM(bN);
          },
          "zUeAs": function (bM, bN) {
            return bM + bN;
          },
          "QhtVd": "px; width:",
        };
        if ("uosDU" === "ECtOD") {
          var bN =
              "record" == bO
                ? "#D20A0A"
                : isMiniPlayer
                  ? "#2C86FE"
                  : "#36B460",
            bO =
              "record" == bO
                ? decimal(
                    a4["minLoop"] /
                      a4["maxLoop"],
                    0x2,
                  )
                : 0x0;
          if (
            ($("#reading-block", a5)["css"]({
              "transform":
                "scale(" + bO + bL["mFwCS"],
            }),
            $($cntRecord)["css"]({
              "color": bN,
            }),
            a7["css"]({
              "background-color":
                bN,
            }),
            !0x0 === bP)
          ) {
            var bP = "",
              bQ =
                bL["EJZhQ"](
                  parseFloat,
                  $incredibox["css"](
                    "width",
                  ),
                ) / a4["maxLoop"],
              bR = 0x0;
            for (bR = 0x0; bR < a4["maxLoop"]; bR++) {
              bP +=
                bL["zUeAs"](
                  "<div class='marker' style='left:",
                  bQ * bR,
                ) + "px'></div>";
            }
            for (
              $("#reading-marker")["html"](bP),
                bP = "",
                "",
                bR = 0x0;
              bR < a4["bonusList"]["length"];
              bR++
            ) {
              bP +=
                "<div class='marker' style='left:" +
                bQ * a4["bonusList"][bR]["loopIndex"] +
                bL["QhtVd"] +
                bQ +
                "px'></div>";
            }
            $(
              "#reading-marker-bonus",
            )["html"](bP);
          }
        } else {
          return a8;
        }
      }),
      (this["getMute"] = function () {
        return az;
      }),
      (this["getHide"] = function () {
        return aB;
      }),
      (this["getSolo"] = function () {
        return aA;
      }),
      (this["setSolo"] = function (bL) {
        (aA = bL)
          ? a7["$btcSolo"]["addClass"](
              "light",
            )
          : a7["$btcSolo"]["removeClass"](
              "light",
            );
      }),
      (this["setLoop"] = function (bL) {
        an = bL;
      }),
      (this["setMoment"] = function (bL) {
        am = bL;
      }),
      (this["setPlaying"] = function (bL) {
        ax = bL;
      }),
      (this["habiller"] = function (
        bL,
        bM,
        bN,
        bO,
        bP,
      ) {
        (a7["checkState"](),
          (ap = bL),
          (aq = bL["getId"]()),
          (am = bM),
          (ar = bN["imgData"]),
          (at = bN["headHeight"]),
          (as = bN["imgSprite"]),
          (aG = bN["color"]),
          (ao = ar["length"]),
          (aw = !0x0),
          ab["css"]({
            "background-color":
              a6["kCWjy"]("#", aG),
          }),
          aI
            ? a7["mode"]("waiting")
            : ((au = !0x0),
              TweenMax["delayedCall"](
                bO,
                function () {
                  a7["rebond"](bP);
                },
              )),
          recordMix["xmlAction"]("append", a7));
      }),
      (this["checkState"] = function () {
        ay &&
          (aI ||
            (TweenMax["killTweensOf"](a7),
            a7["remonte"](0x0, !0x0, !0x1)));
      }),
      (this["deshabiller"] = function (bL, bM) {
        (au &&
          ((au = !0x1),
          TweenMax["killTweensOf"](a7["rebond"]),
          TweenMax["killTweensOf"](a7["rebond2"])),
          (ay = !0x0),
          (aw = !0x1),
          ap["desactiver"](),
          ap["checkusedTouchStart"]());
        a7["posY"];
        var bN = bM ? 0x0 : 0.3;
        (TweenMax["to"](a7, bN, {
          "posY": aR,
          "ease": Quint["easeIn"],
          "onComplete":
            a7["remonte"],
          "onCompleteParams": [
            0x0,
            !0x0,
            bM,
          ],
          "delay": bL,
          "overwrite": !0x0,
        }),
          this["hideLoader"](),
          recordMix["xmlAction"](
            "remove",
            a7,
          ));
      }),
      (this["baisser"] = function (bL, bM) {
        this["posY"] = aR;
      }),
      (this["remonte"] = function (bL, bM, bN) {
        if (((aI = !0x0), !0x0 === bM)) {
          var bO = !modeReplay && !modeRandom && !modeWatch;
          (ap["reactiver"](bO),
            a7["reinit"](),
            majListPoloDrop());
        }
        a7["mode"]("normal");
        var bP =
            aS +
            Math["round"](
              Math["random"]() * aT,
            ),
          bQ = (a7["posY"], bN ? 0x0 : 0.4),
          bR = bN ? 0x0 : bL;
        TweenMax["to"](a7, bQ, {
          "posY": bP,
          "ease": Back["easeOut"],
          "delay": bR,
          "onComplete": function () {
            aI = !0x1;
          },
          "overwrite": !0x0,
        });
      }),
      (this["rebond"] = function (bL) {
        var bM = a7["posY"] - 0x14,
          bN = ax ? "anime" : "waiting",
          bO = bL ? 0x0 : 0.1;
        ((bN = a7["getMute"]()
          ? a6["CyqWH"]
          : bN),
          a7["mode"](bN),
          TweenMax["to"](a7, bO, {
            "posY": bM,
            "ease": Quint["easeOut"],
            "onComplete":
              a7["rebond2"],
            "onCompleteParams":
              [bL],
            "overwrite": !0x0,
          }),
          (au = !0x1));
      }),
      (this["rebond2"] = function (bL) {
        var bM = a7["posY"] + 0x14,
          bN = bL ? 0x0 : 0.2;
        TweenMax["to"](a7, bN, {
          "posY": bM,
          "ease": Back["easeOut"],
          "overwrite": !0x0,
        });
      }),
      (this["showLoader"] = function () {
        ((ac = !0x0),
          aa["addClass"]("show"),
          ab["css"]({
            "animation-duration":
              decimal(getRemainingTime() / 0x3e8, 0x2) + "s",
          }),
          ab["addClass"]("progress"));
      }),
      (this["hideLoader"] = function () {
        ac &&
          ((ac = !0x1),
          aa["removeClass"]("show"),
          ab["removeClass"](
            "progress",
          ));
      }),
      (this["hideYourself"] = function () {
        a6["KjKEu"](ax, aw) &&
          ((aB = !0x0),
          (aN = az ? 0x1 - aM : aN),
          a7["mode"]("hide"));
      }),
      (this["stopHidingYourself"] = function () {
        (ax || aw) && a7["mode"]("unhide");
      }),
      (this[
        "stopHidingYourselfComplete"
      ] = function () {
        ((aB = !0x1),
          az
            ? a7["mode"](a6["CyqWH"])
            : ax
              ? a7["mode"]("anime")
              : a7["mode"]("waiting"));
      }));
    var aV = 0x0,
      aW = [],
      aX = [
        [0x0, 0x1, 0x2, 0x2, 0x1, 0x0],
        [0x0, 0x3, 0x4, 0x5, 0x6, 0x7, 0x8, 0x0],
        [0x0, 0x3, 0x4, 0x4, 0x3, 0x0],
        [
          0x0, 0x1, 0x2, 0x2, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9,
          0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa,
          0xa, 0xa, 0x1, 0x2, 0x2, 0x2, 0x2, 0x0,
        ],
        [
          0x0, 0x1, 0x2, 0x2, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9,
          0x9, 0x9, 0x9, 0x9, 0x1, 0x2, 0x2, 0x9, 0x9, 0x9, 0x9, 0x2, 0x2, 0x9,
          0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9,
          0x9, 0x9, 0x9, 0x9, 0x0,
        ],
        [
          0x0, 0x1, 0x2, 0x2, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9, 0x9,
          0x2, 0x2, 0x2, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0xa, 0x1,
          0x2, 0x2, 0xa, 0xa, 0xa, 0xa, 0xa, 0x2, 0x2, 0x0,
        ],
      ];
    function aY() {
      if (
        a6["dTRbl"](
          "HIPHP",
          "HIPHP",
        )
      ) {
        ax["stop"](!0x0);
      } else {
        var bL = random(0x7) + 0x2;
        TweenMax["delayedCall"](bL, aZ);
      }
    }
    function aZ() {
      if (a6["vLWwM"] !== "gWHtm") {
        (bL["preventDefault"](),
          storage["removeItem"]("popup-bonus-next"),
          storage["removeItem"]("popup-bonus-unlock"));
        for (var bN = 0x1; bN <= appTotalVersion; bN++)
          (storage["removeItem"](
            a6["WntrO"](
              "v" + bN,
              a6["hptzN"],
            ),
          ),
            storage["removeItem"](
              "v" + bN + "-popup-bonus-unlock",
            ),
            storage["removeItem"](
              "v" + bN + "-bonus-complete",
            ));
        addTransition(
          $("#fade-all"),
          "fadeIn",
          "opacity",
          function () {
            window["location"]["href"] =
              "undefined" != typeof appNumberVersion
                ? "?v=" + appNumberVersion
                : "";
          },
        );
      } else {
        aC = a6["ATrTG"](getTime);
        var bL = random(aX["length"] - 0x1);
        ((aW = aX[bL]),
          (aD = aW["length"]),
          (aV = aD / (0x24 * aD)),
          a7["mode"]("cligne"));
      }
    }
    var b0 = appDesktop ? 0x1a4 : 0x190,
      b1 = 0xa4 * aQ,
      b2 = b0 * aQ,
      b3 = 0xa4 * aP,
      b4 = b0 * aP,
      b5 = 0xa4 * aQ,
      b6 = 0x17c * aQ,
      b7 = 0xa4 * aP,
      b8 = 0x17c * aP,
      b9 = 0x28,
      ba = 0x1ec,
      bb = 0x0,
      bc = 0x61 * aQ,
      bd = 0xa4 * aQ,
      bf = b9 * aQ,
      bg = 0xa4 * aP,
      bh = b9 * aP,
      bi = 0x1c2 * aP,
      bj = a6["LomCF"](0x10, aP),
      bk = 0x10 * aQ,
      bl = 0x7 * aQ,
      bm = 0x36,
      bn = 0x6e,
      bo = 0x5f,
      bp = 0x6e;
    function bq() {
      ((aF["globalAlpha"] = 0x1),
        aF["drawImage"](
          aJ,
          0x0,
          0x0,
          b3,
          b4,
          a7["posX"],
          a7["posY"],
          b1,
          b2,
        ));
    }
    function br(bL, bM) {
      ((bL *= aP),
        (bM *= aP),
        aF["drawImage"](
          aJ,
          bL,
          bM,
          bg,
          bh,
          a7["posX"],
          a7["posY"] + bc,
          bd,
          bf,
        ));
    }
    function bs() {
      ((aF["globalAlpha"] = 0x1 - aL),
        aF["drawImage"](
          aJ,
          b3,
          0x0,
          b3,
          b4,
          a7["posX"],
          a7["posY"],
          b1,
          b2,
        ));
    }
    function bt() {
      (bq(), br(ba, bb), bs());
    }
    function bu() {
      ((aF["globalAlpha"] = 0x1),
        aF["drawImage"](
          as,
          0x0,
          0x0,
          b7,
          b8,
          a7["posX"],
          a7["posY"],
          b5,
          b6,
        ));
    }
    function bv() {
      if ("ZrwNQ" !== "ZrwNQ") {
        if (!isnull(a0)) {
          var bM =
            a0["css"]("-webkit-transform") ||
            a0["css"]("-moz-transform") ||
            a0["css"](
              "-ms-transform",
            ) ||
            a0["css"]("-o-transform") ||
            a0["css"]("transform");
          return a6["KDSxj"](isnull, bM)
            ? [0x1]
            : bM["replace"](/[^0-9\-.,]/g, "")[
                "split"
              ](",");
        }
        return [0x1];
      } else {
        (bu(),
          (aF["globalAlpha"] = 0x1 - aM),
          aF["drawImage"](
            as,
            0x2 * b7,
            0x0,
            b7,
            b8,
            a7["posX"],
            a7["posY"],
            b5,
            b6,
          ));
      }
    }
    function bw() {
      (bu(),
        (aN = 0x1),
        (aF["globalAlpha"] = aN),
        aF["drawImage"](
          as,
          0x2 * b7,
          0x0,
          b7,
          b8,
          a7["posX"],
          a7["posY"],
          b5,
          b6,
        ));
    }
    function bx() {
      bu();
      var bL = az ? 0x1 - aM : 0x0;
      ((aN = aN <= bL ? bL : decimal(aN - 0.1, 0x2)),
        (aF["globalAlpha"] = aN),
        aF["drawImage"](
          as,
          0x2 * b7,
          0x0,
          b7,
          b8,
          a7["posX"],
          a7["posY"],
          b5,
          b6,
        ),
        a6["tydKj"](aN, bL) &&
          a7["stopHidingYourselfComplete"]());
    }
    function by() {
      au
        ? bt()
        : (a7["anime"](),
          (aF["globalAlpha"] = 0x1),
          aF["drawImage"](
            as,
            b7,
            0x0,
            b7,
            b8,
            a7["posX"],
            a7["posY"],
            b5,
            b6,
          ),
          aF["drawImage"](
            as,
            ai,
            Math["ceil"](aj) + 0x1,
            b7,
            Math["floor"](at * aP) - 0x1,
            a7["posX"] + ak,
            a6["WntrO"](
              Math["ceil"](
                a6["WntrO"](
                  a7["posY"],
                  al,
                ),
              ),
              0x1,
            ),
            b5,
            Math["floor"](at * aQ) - 0x1,
          ));
    }
    function bz() {
      var bL = a6["IiZGa"](timenow, aC),
        bM = Math["floor"](bL * aV);
      ((bM = bM > aD - 0x1 ? aD - 0x1 : bM),
        bq(),
        br(ba, a6["LomCF"](aW[bM], b9)),
        bs(),
        bM >= aD - 0x1 &&
          a7["mode"](a6["CokeD"]));
    }
    function bA() {
      if (ay) by();
      else {
        a6["ATrTG"](bq);
        var bL = a7["getPupPos"](bm, bn),
          bM = a7["getPupPos"](bo, bp);
        (aF["drawImage"](
          aJ,
          0x0,
          bi,
          bj,
          bj,
          bL[0x0],
          bL[0x1],
          bk,
          bk,
        ),
          aF["drawImage"](
            aJ,
            0x0,
            bi,
            bj,
            bj,
            bM[0x0],
            bM[0x1],
            bk,
            bk,
          ),
          a6["yBjmR"](
            mouseY,
            a6["WntrO"](af, a7["posY"]) +
              0x32,
          )
            ? br(0x148, 0x78)
            : mouseY >= af + a7["posY"] + 0x32 &&
                a6["yBjmR"](
                  mouseY,
                  af + a7["posY"] + 0x64,
                )
              ? br(0x148, 0x50)
              : mouseY >= af + a7["posY"] + 0xb4
                ? br(0x148, 0x28)
                : br(0x148, 0x0));
      }
    }
    function bB() {
      (bA(), bs());
    }
    function bC() {
      bA();
    }
    ((this["mode"] = function (bL) {
      if (bL != aH)
        switch ((TweenMax["killTweensOf"](aZ), (aH = bL))) {
          case "normal":
            ((aK = bt), aY());
            break;
          case "cligne":
            aK = bz;
            break;
          case "regarde":
            aK = bB;
            break;
          case "hover":
            aK = bC;
            break;
          case "waiting":
            aK = bu;
            break;
          case "anime":
            aK = by;
            break;
          case "mute":
            aK = bv;
            break;
          case "hide":
            aK = bw;
            break;
          case "unhide":
            aK = bx;
        }
    }),
      (this["draw"] = function () {
        aK();
      }),
      (this["updateLoader"] = function () {}),
      (this["anime"] = function () {
        var bL = frame;
        (boucleA && ao == frameTotal && (bL += frameHalf),
          (ai = ar[(bL = bL >= ao - 0x1 ? ao - 0x1 : bL)][0x0] * aP),
          (aj = ar[bL][0x1] * aP),
          (ak = ar[bL][0x2] * aQ),
          (al = ar[bL][0x3] * aQ));
      }),
      (this["getPupPos"] = function (bL, bM) {
        var bN = (mouseX - ad) / stageScale,
          bO = a6["IiZGa"](mouseY, af) / stageScale,
          bP = bN / poloScale - bL - this["posX"] / aQ,
          bQ = bO / poloScale - bM - this["posY"] / aQ,
          bR = Math["atan2"](bQ, bP);
        return [
          bl * Math["cos"](bR) +
            (a7["posX"] + bL * aQ),
          bl * Math["sin"](bR) +
            (a7["posY"] + bM * aQ),
        ];
      }));
    var bD = 0x0,
      bE = 0x0,
      bF = isTouchCapable ? 0x3c * stageScale : 0x14,
      bG = 0x0,
      bH = isTouchCapable ? 0x3c * stageScale : 0x14;
    function bI(bL) {
      (notnull(bL) && bL["preventDefault"](),
        aA
          ? (a6["OQOsC"](0x1, getTotalSolo())
              ? stopSoloPolo()
              : a7["mute"](),
            (aA = !0x1))
          : a7["switchMute"](),
        az || aA || stopOtherSolo());
    }
    function bJ(bL) {
      var bM = {
        "qAWMx": "Mac OS X",
        "GJhaT": "Mac OS",
        "yfbQs": "(?)",
        "ohPbH": "Vista",
        "foHBq": "NT 4.0",
        "ipCco": function (bN, bO) {
          return bN == bO;
        },
        "ISTwl": function (bN, bO) {
          return bN + bO;
        },
        "ShpCY": function (bN, bO) {
          return bN(bO);
        },
        "SHeli": function (bN, bO) {
          return bN != bO;
        },
        "rzNQa": function (bN, bO) {
          return bN + bO;
        },
        "vYQAO": "iOS",
        "KQqJx": "iPhone",
        "aWlJK": function (bN, bO) {
          return bN == bO;
        },
        "svaKL": "mac os x",
        "fKoYI": "osx",
        "rNyuw": function (bN, bO, bP) {
          return bN(bO, bP);
        },
        "TiJpG": function (bN, bO) {
          return bN + bO;
        },
        "PbByg": function (bN, bO) {
          return bN != bO;
        },
      };
      if (a6["PpoRe"] === a6["SoHWl"]) {
        var bO,
          bP,
          bQ,
          bR =
            navigator["userAgent"] ||
            navigator["vendor"] ||
            window["opera"],
          bS = bR["toLowerCase"](),
          bT = "(?)";
        /(fban|fbios|fbav|fbbv|fbid)/["test"](bS)
          ? (bT = "Facebook")
          : /(twitter)/["test"](bS) &&
            (bT = "Twitter");
        var bU = "(?)";
        /(windows|win16)/["test"](bS)
          ? (bU = "Windows")
          : /(android)/["test"](bS)
            ? (bU = "Android")
            : /(iphone|ipad|ipod)/["test"](bS)
              ? (bU = "iOS")
              : /(mac os x)/["test"](bS)
                ? (bU = bM["qAWMx"])
                : /(macppc|macintel|mac_powerpc|macintosh)/[
                    "test"
                  ](bS) && (bU = bM["GJhaT"]);
        var bV = bM["yfbQs"];
        /(windows phone|windows phone)/["test"](bS)
          ? (bV = "Windows phone")
          : /(windows|win16)/["test"](bS)
            ? (bV = "PC")
            : /(android)/["test"](bS)
              ? (bV = "Android")
              : /(ipad)/["test"](bS)
                ? (bV = "iPad")
                : /(iphone)/["test"](bS)
                  ? (bV = "iPhone")
                  : /(ipod)/["test"](bS)
                    ? (bV = "iPod")
                    : /(mac)/["test"](bS) &&
                      (bV = "Mac");
        var bW = "(?)";
        trustAppMobile
          ? (bW = device["version"])
          : "Windows" == bU
            ? /(windows 10.0|windows nt 10.0)/["test"](bS)
              ? (bW = "10")
              : /(windows 8.1|windows nt 6.3)/["test"](bS)
                ? (bW = "8.1")
                : /(windows 8|windows nt 6.2)/["test"](bS)
                  ? (bW = "8")
                  : /(windows 7|windows nt 6.1)/["test"](bS)
                    ? (bW = "7")
                    : /(windows nt 6.0)/["test"](bS)
                      ? (bW = bM["ohPbH"])
                      : /(windows nt 5.2)/["test"](bS)
                        ? (bW = "Server 2003")
                        : /(windows nt 5.1|windows xp)/["test"](bS)
                          ? (bW = "XP")
                          : /(windows nt 5.0|windows 2000)/[
                                "test"
                              ](bS)
                            ? (bW = "2000")
                            : /(win 9x 4.90|windows me)/[
                                  "test"
                                ](bS)
                              ? (bW = "ME")
                              : /(windows 98|win98)/["test"](
                                    bS,
                                  )
                                ? (bW = "98")
                                : /(windows 95|win95|windows_95)/[
                                      "test"
                                    ](bS)
                                  ? (bW = "95")
                                  : /(windows nt 4.0|winnt4.0|winnt|windows nt)/[
                                        "test"
                                      ](bS)
                                    ? (bW = bM["foHBq"])
                                    : /(windows ce)/["test"](bS)
                                      ? (bW = "CE")
                                      : /(win16)/["test"](
                                          bS,
                                        ) && (bW = "3.11")
            : "Android" == bU
              ? ((bO = "Android"),
                (bP = bR["toLowerCase"]()[
                  "indexOf"
                ](bO["toLowerCase"]())),
                (bQ = parseFloat(
                  bR["slice"](
                    bP + bO["length"],
                    bP + bO["length"] + 0x6,
                  ),
                )),
                (bW = isNaN(bQ) ? bW : bQ))
              : bM["ipCco"]("iOS", bU)
                ? ((bO = "OS"),
                  (bP = bR["toLowerCase"]()[
                    "indexOf"
                  ](bO["toLowerCase"]())),
                  (bQ = bR["slice"](
                    bM["ISTwl"](
                      bP,
                      bO["length"],
                    ),
                    bP + bO["length"] + 0x6,
                  )),
                  (bQ = bM["ShpCY"](
                    parseFloat,
                    bQ["replace"]("_", "."),
                  )),
                  (bW = isNaN(bQ) ? bW : bQ))
                : -0x1 !=
                    bU["indexOf"]("Mac OS") &&
                  ((bO = bM["SHeli"](
                    -0x1,
                    bU["indexOf"](
                      "Mac OS X",
                    ),
                  )
                    ? "Mac OS X"
                    : "Mac OS"),
                  (bP = bR["toLowerCase"]()[
                    "indexOf"
                  ](bO["toLowerCase"]())),
                  (bQ = bR["slice"](
                    bP + bO["length"],
                    bM["rzNQa"](
                      bP,
                      bO["length"],
                    ) + 0x6,
                  )),
                  (bQ = parseFloat(
                    bQ["replace"]("_", "."),
                  )),
                  (bW = isNaN(bQ) ? bW : bQ));
        var bX = 0x0;
        if (
          bM["vYQAO"] == bU &&
          bM["KQqJx"] == bV
        ) {
          var bY = window["screen"]["width"],
            bZ = window["screen"]["height"];
          ((bX = 0x0),
            0x140 == bY && 0x1e0 == bZ && (bX = 0x4),
            0x140 == bY && 0x238 == bZ && (bX = 0x5),
            0x177 == bY && 0x29b == bZ && (bX = 0x6),
            bM["aWlJK"](0x19e, bY) && 0x2e0 == bZ && (bX = 0x6),
            0x177 == bY && 0x32c == bZ && (bX = 0xa),
            0x19e == bY && 0x380 == bZ && (bX = 0xa));
        }
        var c0 = "";
        ((c0 =
          bM["svaKL"] == bU["toLowerCase"]()
            ? bM["fKoYI"]
            : c0),
          (c0 =
            "windows" == bU["toLowerCase"]()
              ? "win"
              : c0),
          (c0 =
            "android" == bU["toLowerCase"]()
              ? "and"
              : c0),
          (c0 =
            "ios" == bU["toLowerCase"]()
              ? "ios"
              : c0));
        navigator["appVersion"];
        var c1,
          c2,
          c3,
          c4 = navigator["appName"],
          c5 =
            "" +
            parseFloat(navigator["appVersion"]),
          c6 = bM["rNyuw"](
            parseInt,
            navigator["appVersion"],
            0xa,
          );
        (bM["SHeli"](
          -0x1,
          (c2 = bR["indexOf"]("OPR/")),
        )
          ? ((c4 = "Opera"),
            (c5 = bR["substring"](c2 + 0x4)))
          : -0x1 !=
              (c2 = bR["indexOf"]("Opera"))
            ? ((c4 = "Opera"),
              (c5 = bR["substring"](
                bM["TiJpG"](c2, 0x6),
              )),
              -0x1 !=
                (c2 = bR["indexOf"](
                  "Version",
                )) && (c5 = bR["substring"](c2 + 0x8)))
            : -0x1 !=
                (c2 = bR["indexOf"]("Edge"))
              ? ((c4 =
                  "Microsoft Edge"),
                (c5 = bR["substring"](c2 + 0x5)))
              : bM["PbByg"](
                    -0x1,
                    (c2 = bR["indexOf"](
                      "MSIE",
                    )),
                  )
                ? ((c4 =
                    "Microsoft Internet Explorer"),
                  (c5 = bR["substring"](c2 + 0x5)))
                : -0x1 !=
                    (c2 = bR["indexOf"](
                      "Trident",
                    ))
                  ? ((c4 = "Microsoft Internet Explorer"),
                    -0x1 !=
                      (c2 = bR["indexOf"]("rv:")) &&
                      (c5 = bR["substring"](
                        c2 + 0x3,
                      )))
                  : -0x1 !=
                        (c2 = bR["indexOf"](
                          "CriOS",
                        )) && /iphone|ipod|ipad/i["test"](bR)
                    ? ((c4 = "Google Chrome for IOS"),
                      (c5 = bR["substring"](c2 + 0x6)))
                    : -0x1 !=
                        (c2 = bR["indexOf"](
                          "Chrome",
                        ))
                      ? ((c4 = "Google Chrome"),
                        (c5 = bR["substring"](c2 + 0x7)))
                      : -0x1 !=
                          (c2 = bR["indexOf"](
                            "Safari",
                          ))
                        ? ((c4 = "Safari"),
                          (c5 = bR["substring"](c2 + 0x7)),
                          -0x1 !=
                            (c2 = bR["indexOf"](
                              "Version",
                            )) && (c5 = bR["substring"](c2 + 0x8)))
                        : -0x1 !=
                            (c2 = bR["indexOf"](
                              "Firefox",
                            ))
                          ? ((c4 = "Mozilla Firefox"),
                            (c5 = bR["substring"](
                              c2 + 0x8,
                            )))
                          : (c1 = bR["lastIndexOf"](" ") + 0x1) <
                              (c2 = bR["lastIndexOf"]("/")) &&
                            ((c4 = bR["substring"](c1, c2)),
                            (c5 = bR["substring"](c2 + 0x1)),
                            c4["toLowerCase"]() ==
                              c4["toUpperCase"]() &&
                              (c4 = navigator["appName"])),
          -0x1 != (c3 = c5["indexOf"](";")) &&
            (c5 = c5["substring"](0x0, c3)),
          -0x1 != (c3 = c5["indexOf"](" ")) &&
            (c5 = c5["substring"](0x0, c3)),
          (c6 = parseInt("" + c5, 0xa)),
          isNaN(c6) &&
            ((c5 =
              "" +
              parseFloat(
                navigator["appVersion"],
              )),
            (c6 = parseInt(navigator["appVersion"], 0xa))));
        var c7 = getUUID(),
          c8 = notnull(navigator["language"])
            ? navigator["language"]
            : "",
          c9 = {
            "osName": bU,
            "osTiny": c0,
            "osVersion":
              bW["toString"](),
            "deviceModel": bV,
            "deviceNumber": bX,
            "browserName": c4,
            "browserVersion": c6,
            "browserFullVersion":
              c5,
            "browserAppName":
              navigator["appName"],
            "browserUserAgent":
              navigator["userAgent"],
            "language": c8,
            "webviewEmbed": bT,
            "uuid": c7,
          };
        if (!0x0 === bQ)
          for (var ca in c9)
            "string" == typeof c9[ca] &&
              (c9[ca] = c9[ca]["toLowerCase"]());
        return c9;
      } else {
        (notnull(bL) &&
          bL["preventDefault"](),
          clickPolo(a7));
      }
    }
    function bK(bL) {
      (notnull(bL) && bL["preventDefault"](),
        aA ? ((aA = !0x1), unmuteAll(a7)) : ((aA = !0x0), muteAll(a7)));
    }
    ((this["activerClick"] = function () {
      ((av = !0x0),
        a8["on"](evtPress, a7["touchStart"]),
        a7["activerCtrl"]());
    }),
      (this["desactiverClick"] = function () {
        ((av = !0x1),
          TweenMax["killTweensOf"](
            a7["touchLong"],
          ),
          a8["off"](
            evtPress,
            a7["touchStart"],
          ),
          a8["off"](evtMove, a7["touchMove"]),
          a8["off"](evtPressEnd, a7["touchEnd"]),
          a7["desactiverCtrl"]());
      }),
      (this["touchStart"] = function (bL) {
        (bL["preventDefault"](), !0x1);
        var bM = notnull(
          (bL = ~bL["type"]["indexOf"](
            "touch",
          )
            ? bL["originalEvent"]
            : bL)["targetTouches"],
        )
          ? bL["targetTouches"][0x0]
          : bL;
        ((bD = bE = bM["pageX"]),
          (bG = bM["pageY"]),
          TweenMax["delayedCall"](
            0.25,
            a7["touchLong"],
            [bL],
          ),
          a8["off"](
            evtPress,
            a7["touchStart"],
          ),
          a8["on"](evtMove, a7["touchMove"]),
          a8["on"](evtPressEnd, a7["touchEnd"]));
      }),
      (this["touchMove"] = function (bL) {
        bL["preventDefault"]();
        var bM = notnull(
          (bL = ~bL["type"]["indexOf"](
            "touch",
          )
            ? bL["originalEvent"]
            : bL)["targetTouches"],
        )
          ? bL["targetTouches"][0x0]
          : bL;
        ((bE = bM["pageX"]),
          bM["pageY"] > bG + bH &&
            Math["abs"](bE - bD) < bF &&
            (TweenMax["killTweensOf"](a7["touchLong"]),
            clickPolo(a7)));
      }),
      (this["touchLong"] = function (bL) {
        (bL["preventDefault"](),
          TweenMax["killTweensOf"](
            a7["touchLong"],
          ),
          (aA = !0x0),
          soloPolo(),
          a7["$btcSolo"]["addClass"](
            "light",
          ));
      }),
      (this["touchEnd"] = function (bL) {
        (bL["preventDefault"](),
          !0x0,
          TweenMax["killTweensOf"](a7["touchLong"]),
          a8["off"](
            evtMove,
            a7["touchMove"],
          ),
          a8["off"](
            evtPressEnd,
            a7["touchEnd"],
          ),
          a8["on"](evtPress, a7["touchStart"]),
          aA
            ? (a6["jHEoY"](0x1, getTotalSolo())
                ? stopSoloPolo()
                : a7["mute"](),
              (aA = !0x1),
              a7["$btcSolo"]["removeClass"](
                a6["JhOdG"],
              ))
            : a7["switchMute"]());
      }),
      (this["activerCtrl"] = function () {
        isMouseDevice &&
          !isTouchDevice &&
          (aU["addClass"]("visible")[
            "on"
          ](evtPress, stopProp),
          a7["$btcMute"]["on"](evtClick, bI),
          a7["$btcSolo"]["on"](evtClick, bK),
          a7["$btcStop"]["on"](evtClick, bJ));
      }),
      (this["desactiverCtrl"] =
        function () {
          isMouseDevice &&
            !isTouchDevice &&
            (aU["removeClass"]("visible")[
              "off"
            ](),
            a7["$btcMute"]
              ["off"]()
              ["removeClass"]("light"),
            a7["$btcSolo"]
              ["off"]()
              ["removeClass"](
                "light",
              ),
            a7["$btcStop"]
              ["off"]()
              ["removeClass"]("light"));
        }),
      (this["playSound"] = function () {
        ((ax = !0x0),
          this["sound"]["play"](),
          an++);
      }),
      (this["stopSound"] = function (bL) {
        if ("PEcIi" !== "MIgIZ") {
          ((ax = !0x1),
            this["sound"]["stop"](bL));
        } else {
          (bL["preventDefault"](),
            preventAction(function () {
              socialSharingOk("mail");
            }));
        }
      }),
      (this["mute"] = function () {
        ((az = !0x0),
          aB ||
            (a7["mode"]("mute"),
            a7["$btcMute"]["addClass"](
              "light",
            )),
          a7["sound"]["mute"](),
          recordMix["xmlAction"]("mute", a7));
      }),
      (this["unmute"] = function () {
        ((az = !0x1),
          aB ||
            (ax
              ? this["mode"]("anime")
              : this["mode"]("waiting"),
            a7["$btcMute"]["removeClass"](
              a6["JhOdG"],
            )),
          this["sound"]["unmute"](),
          recordMix["xmlAction"]("unmute", a7));
      }),
      (this["switchMute"] = function () {
        az ? a7["unmute"]() : a7["mute"]();
      }),
      (this["hitTest"] = function (bL, bM) {
        var bN = bL / stageScale,
          bO = bM / stageScale;
        return (
          bN > ag["px"] &&
          bN < ag["px"] + ag["width"] &&
          bO > ag["py"] &&
          bO < ah
        );
      }),
      (this["hitTestPicto"] = function (bL) {
        if (!aw && !ay) {
          var bM = bL["getBound"]();
          return a7["hitTest"](
            Math["round"](bM["px"] * stageScale),
            Math["round"](bM["py"] * stageScale),
          );
        }
        return !0x1;
      }),
      (this["rollover"] = function () {
        aO || ((aO = !0x0), a7["mode"]("hover"));
      }),
      (this["rollout"] = function (bL) {
        !!notnull(bL) && bL
          ? ((aO = !0x1), a7["mode"]("normal"))
          : aO &&
            ((aO = !0x1), a7["mode"]("regarde"));
      }),
      this["setPosition"](),
      this["reinit"]());
  },
  PictoObject = function (g, h) {
    var j = {
      "nYqZp": function (G, H) {
        return G * H;
      },
      "EnIqm": function (G, H) {
        return G(H);
      },
      "XkXzJ": "drag",
      "KplNm": "epWfy",
      "EbhdV": "flashme",
      "SaDDN": function (G, H) {
        return G + H;
      },
    };
    var k,
      q,
      v,
      w = this,
      x = g,
      y = $(j["SaDDN"]("#picto", x), h),
      z = $(".scale", y),
      A = !0x1,
      B = y["innerWidth"](),
      C = 0x0,
      D = isMobile ? 1.1 : 1.2,
      E = 0x0,
      F = { "px": 0x0, "py": 0x0 };
    ((this["getDiv"] = function () {
      return y;
    }),
      (this["getId"] = function () {
        return x;
      }),
      (this["getColor"] = function () {}),
      (this["use"] = !0x1),
      (this["polo"] = null),
      (this["init"] = function (G, H) {
        ((E = j["nYqZp"](-x, B)),
          y["css"]({
            "top": H + "px",
            "left": G + "px",
          }),
          z["css"]({
            "background-position":
              String(E) + "px 0px",
          }),
          w["setPosition"]());
      }),
      (this["setPosition"] = function () {
        (y["parent"]()["offset"]()[
          "top"
        ],
          y["parent"]()["offset"]()[
            "left"
          ],
          (q = y["offset"]()["left"]),
          (v = y["offset"]()["top"]));
      }),
      (this["getBound"] = function () {
        return F;
      }),
      (this["activer"] = function () {
        (w["desactiver"](),
          y["on"](evtPress, w["touchStart"]));
      }),
      (this["desactiver"] = function () {
        (y["off"](),
          j["EnIqm"](notnull, k) &&
            (k["off"](evtMove, w["touchMove"]),
            k["off"](
              evtPressEnd,
              w["touchEnd"],
            ),
            k["off"](
              evtPressEnd,
              w["usedTouchEnd"],
            )));
      }),
      (this["touchStart"] = function (G) {
        (G["preventDefault"](),
          A ||
            (isMouseDevice &&
              !isTouchDevice &&
              $(".polo")["addClass"](
                "noPointerEvents",
              ),
            (A = !0x0),
            y["off"](),
            (k = ~G["type"]["indexOf"](
              "touch",
            )
              ? y
              : $body)["on"](evtMove, w["touchMove"]),
            k["on"](evtPressEnd, w["touchEnd"]),
            y["removeClass"]("flashme"),
            y["addClass"]("drag"),
            w["touchMove"](G),
            pictoOnDrag(w)));
      }),
      (this["touchMove"] = function (G) {
        G["preventDefault"]();
        var H = notnull(
          (G = ~G["type"]["indexOf"](
            "touch",
          )
            ? G["originalEvent"]
            : G)["targetTouches"],
        )
          ? G["targetTouches"][0x0]
          : G;
        (w["bouger"](
          H["pageX"],
          H["pageY"],
        ),
          G["preventDefault"](),
          pictoOnMove(w));
      }),
      (this["touchEnd"] = function (G) {
        (G["preventDefault"](),
          isMouseDevice &&
            !isTouchDevice &&
            $(".polo")["removeClass"](
              "noPointerEvents",
            ),
          w["stopDrag"](),
          pictoOnDrop(w));
      }),
      (this["stopDrag"] = function () {
        ((A = !0x1),
          k["off"](evtMove, w["touchMove"]),
          k["off"](
            evtPressEnd,
            w["touchEnd"],
          ),
          y["removeClass"](j["XkXzJ"]));
      }),
      (this["bouger"] = function (G, H) {
        F = { "px": G, "py": H };
        var I = (G - q) / stageScale,
          J = (H - v) / stageScale;
        ((I -= (B / 0x2) * pictoScale),
          (J -= (B / D) * pictoScale),
          (I /= pictoScale),
          (J /= pictoScale),
          y["css"]({
            "transform":
              "translate3d(" +
              I +
              "px, " +
              J +
              "px, 0px)",
          }));
      }),
      (this["replacer"] = function () {
        if ("epWfy" !== j["KplNm"]) {
          (clearInterval(x),
            null != A &&
              h &&
              (isIOS && iosVersionNumber < 0x67
                ? A["noteOff"](0x0)
                : A["stop"](0x0),
              (A["onended"] = null)),
            (A = null),
            (k = null),
            E ||
              ((D = !0x1),
              (q = 0x0),
              (v = 0x0),
              (w = 0x0),
              (C = null),
              (h = !0x1)));
        } else {
          (A && w["stopDrag"](),
            y["addClass"]("replacer")[
              "one"
            ](animationEnd, w["replacerFini"]));
        }
      }),
      (this["absorber"] = function (G) {
        (y["css"]({
          "transform": "translate3d(0px, 0px, 0px)",
        }),
          z["css"]({
            "background-position":
              String(E) + "px -68px",
          }),
          y["removeClass"]("replacer"),
          y["addClass"]("griser"),
          (w["use"] = !0x0),
          (w["polo"] = G),
          y["off"]()["on"](evtPress, w["usedTouchStart"]));
      }),
      (this["reactiver"] = function (G) {
        var H = !!notnull(G) && G;
        (z["css"]({
          "background-position":
            String(E) + "px 0px",
        }),
          y["removeClass"](
            "griser",
          ),
          !H || modeRandom || modeReplay
            ? w["replacerFini"]()
            : y["addClass"]("flashme")[
                "one"
              ](animationEnd, function (I) {
                ($(I["target"])[
                  "removeClass"
                ](j["EbhdV"]),
                  w["replacerFini"]());
              }));
      }),
      (this["replacerFini"] = function () {
        (y["removeClass"](
          "replacer",
        ),
          y["css"]({
            "transform":
              "translate3d(0px ,0px, 0px)",
          }),
          (w["use"] = !0x1),
          w["activer"]());
      }),
      (this["usedTouchStart"] = function (G) {
        (G["preventDefault"](),
          (C = getTime()),
          showPoloInArray([
            w["polo"]["getId"](),
          ]),
          k["on"](evtPressEnd, w["usedTouchEnd"]));
      }),
      (this["usedTouchEnd"] = function (G) {
        (G["preventDefault"](),
          k["off"](
            evtPressEnd,
            w["usedTouchEnd"],
          ),
          stopShowingPoloInArray(C),
          (C = 0x0));
      }),
      (this[
        "checkusedTouchStart"
      ] = function () {
        0x0 != C && w["usedTouchEnd"]();
      }));
  },
  BonusObject = function (j, q, z, G) {
    var H = {
      "spWxL": function (ad, ae) {
        return ad + ae;
      },
      "thlFG": function (ad, ae) {
        return ad != ae;
      },
      "iuHEE": function (ad, ae) {
        return ad < ae;
      },
      "ADjpt": "inprogress",
      "AwuqE": function (ad, ae) {
        return ad / ae;
      },
      "ItAyJ": "show",
      "aGYpQ": function (ad, ae) {
        return ad + ae;
      },
      "AWwcp": function (ad, ae, af) {
        return ad(ae, af);
      },
      "ApjJZ": function (ad, ae) {
        return ad + ae;
      },
    };
    var I,
      J = this,
      K = q,
      L = j + 0x1,
      M = $("#bt-bonus-" + L),
      N = M["find"](".quarter"),
      O = $(".circle", M),
      Q = $("#box-video .video#video" + L),
      R = $(
        "#box-video .video#video" +
          L +
          " video",
      )[0x0],
      U = !0x1,
      V = !0x1,
      W = !0x1,
      X = new SoundObject(
        z,
        H["aGYpQ"]("bonus", L),
      ),
      Y = new SoundObject(z, "aspire" + L),
      Z = new SoundObject(z, "expire" + L),
      a0 = G["snd"],
      a1 = G["aspire"],
      a2 = G["expire"],
      a3 = numberArray(
        K["code"]["split"](","),
      ),
      a4 = a3["length"],
      a5 = [],
      a6 = 0x0,
      a7 = 0x0;
    ((this["tabSVG"] = a5),
      (this["video"] = R),
      (this["found"] = !0x1),
      (this["unlock"] = !0x1),
      (J["cntCode"] = 0x0),
      (this["init"] = function () {
        var ad =
          storage["getItem"](
            "v" +
              appVersion +
              "-bonus-complete",
          ) || 0x0;
        J["getId"]() <= ad && J["unlockme"]();
        for (var ae = 0x0; ae < a4; ae++) {
          var af = {
            "obj": $(
              H["spWxL"](".svg.q", ae + 0x1),
              N,
            ),
            "col": $(
              ".svg.q" +
                (ae + 0x1) +
                " svg",
              N,
            )["css"]("fill"),
          };
          a5["push"](af);
        }
        J["modeTouch"]();
      }),
      (this["reinit"] = function () {
        (J["hideLoader"](),
          M["removeClass"](
            "inprogress found bounce",
          ),
          N["find"](".svg")[
            "removeClass"
          ]("directshow show hide"),
          (J["found"] = !0x1),
          (J["inprogress"] = !0x1),
          (J["cntCode"] = 0x0),
          J["modeTouch"]());
      }),
      (this["modeTouch"] = function () {
        M["off"]()["on"](
          evtPress,
          J["touchStart"],
        );
      }),
      (this["modeClick"] = function () {
        M["off"]()["on"](
          "click",
          J["launchVideo"],
        );
      }),
      (this["unlockme"] = function () {
        (M["addClass"]("unlock"),
          (this["unlock"] = !0x0));
      }),
      (this["getId"] = function () {
        return L - 0x1;
      }),
      (this["getCode"] = function () {
        return a3;
      }));
    var a8 = $(
        "<div class=\"zone\"><div class=\"loader\"><div class=\"bar\"></div></div></div>",
      ),
      a9 = $(".loader", a8),
      aa = H["AWwcp"]($, ".bar", a8),
      ab = !0x1;
    ($boxLoaderBonus["append"](a8),
      (this["showLoader"] = function () {
        ((ab = !0x0),
          a9["addClass"]("show"),
          aa["css"]({
            "animation-duration":
              decimal(getRemainingTimeBeforeBonus() / 0x3e8, 0x2) + "s",
          }),
          aa["addClass"](
            "progress",
          ));
      }),
      (this["hideLoader"] = function () {
        ab &&
          ((ab = !0x1),
          a9["removeClass"]("show"),
          aa["removeClass"]("progress"));
      }));
    var ac = new ClockObject(
      H["ApjJZ"](
        "canvas-bt-bonus-",
        L,
      ),
    );
    (ac["init"](0x2b, 0x2b, 0x1, 0x23, 0x10),
      (this["playAspiration"] = function (ad) {
        ((ad = notnull(ad) ? ad : 0x0),
          Y["prepare"](a1, 0x0),
          Y["play"](ad, !0x0),
          (W = !0x0));
      }),
      (this["stopAspiration"] = function () {
        W && (Y["stop"](), (W = !0x1));
      }),
      (this["playExpiration"] = function () {
        if ("rvpCA" === "rvpCA") {
          (Z["prepare"](a2, 0x1), Z["play"](0x0, !0x0));
        } else {
          createFocus("popup-album");
        }
      }),
      (this["stopExpiration"] = function () {
        Z["stop"]();
      }),
      (this["hasCode"] = function (ad) {
        return H["thlFG"](
          -0x1,
          a3["indexOf"](ad),
        );
      }),
      (this["checkCode"] = function (ad, ae) {
        var af = a3["indexOf"](ad);
        af > -0x1 &&
          (ae
            ? J["showQuarter"](af)
            : J["hideQuarter"](af));
      }),
      (this["showQuarter"] = function (ad) {
        J["cntCode"]++;
        var ae = a5[ad]["obj"],
          af = a5[ad]["col"];
        (J["cntCode"] == a4 &&
          J["unlock"] &&
          J["hasBeenFound"](),
          0x1 == J["cntCode"] &&
            ((J["inprogress"] = !0x0),
            M["addClass"](
              "inprogress",
            )),
          O["addClass"]("show")[
            "one"
          ](animationEnd, function (ag) {
            $(ag["target"])["removeClass"](
              "show",
            );
          }),
          O["css"]({
            "border-color": af,
          }),
          ae["removeClass"]("hide")[
            "addClass"
          ]("directshow show"));
      }),
      (this["hideQuarter"] = function (ad) {
        var ae = {
          "DAgnB":
            "directshow show hide",
        };
        var af = a5[ad]["obj"];
        (J["unlock"]
          ? af["addClass"]("hide")[
              "one"
            ](animationEnd, function (ag) {
              $(ag["target"])["removeClass"](
                ae["DAgnB"],
              );
            })
          : af["removeClass"]("directshow show hide"),
          J["cntCode"] == a4 &&
            (cancelClickBtBonus(), this["notFoundAnymore"]()),
          J["cntCode"]--,
          H["iuHEE"](J["cntCode"], 0x0) &&
            (J["cntCode"] = 0x0),
          0x0 == J["cntCode"] &&
            ((J["inprogress"] = !0x1),
            M["removeClass"](H["ADjpt"])));
      }),
      (this["hideClock"] = function () {
        ac["stop"](!0x0);
      }),
      (this["render"] = function (ad) {
        ac["render"]();
      }),
      (this["hasBeenFound"] = function () {
        (modeReplay ||
          (M["addClass"](
            "found bounce",
          ),
          popupBonusUnlocked()),
          J["modeClick"](),
          (J["found"] = !0x0));
      }),
      (this["notFoundAnymore"] =
        function () {
          (modeReplay ||
            M["removeClass"](
              "found bounce",
            ),
            (J["found"] = !0x1),
            J["hideClock"](),
            J["hideLoader"](),
            J["modeTouch"]());
        }),
      (this["touchStart"] = function (ad) {
        if ("eGtOn" !== "QBXOL") {
          (ad["preventDefault"](),
            J["unlock"]
              ? bonusPlaying ||
                ((I = ~ad["type"][
                  "indexOf"
                ]("touch")
                  ? M
                  : $body)["on"](
                  evtPressEnd,
                  J["touchEnd"],
                ),
                (a6 = getTime()),
                showPoloAndPictoInCombo(L))
              : popupFindPreviousBonus());
        } else {
          (ad["preventDefault"](),
            $body["off"](
              evtPressEnd,
              q["onRelease"],
            ),
            q["$box"]["off"](
              evtMove,
              q["onMove"],
            ),
            G < -0x64
              ? I != L - 0x1
                ? q["slide"]("left")
                : q["slide"]()
              : G > 0x64 && 0x0 !== I
                ? q["slide"]("right")
                : q["slide"](),
            (z = 0x0),
            (G = 0x0));
        }
      }),
      (this["touchEnd"] = function (ad) {
        (ad["preventDefault"](),
          I["off"](
            evtPressEnd,
            J["touchEnd"],
          ),
          stopShowingPoloInArray(a6));
      }),
      (this["launchVideo"] = function () {
        if (!bonusWaiting && !bonusPlaying) {
          var ad = !app["bonusloopA"] || boucleA;
          (!modeWatch && getRemainingTime() < 0x1f4 && ad) ||
            ((V = !0x0),
            J["modeTouch"](),
            J["showLoader"](),
            recordMix["xmlAction"]("bonus", J),
            clickBtBonus(L),
            M["removeClass"]("bounce"),
            O["addClass"](
              "showCircle",
            )["one"](animationEnd, function (ae) {
              $(ae["target"])["removeClass"](
                "showCircle",
              );
            }),
            J["prepareVideo"](0x1));
        }
      }),
      (this["prepareVideo"] = function (ad) {
        if ("VNmRz" !== "VNmRz") {
          return getCSSMatrix(ad)[0x0];
        } else {
          (0x0,
            (a7 = H["AwuqE"](
              app["looptime"] * (ad - 0x1),
              0x3e8,
            )),
            (R["currentTime"] = a7));
        }
      }),
      (this["videoPlaying"] = function () {}),
      (this["videoEnded"] = function () {}),
      (this["loopAtFirstFrame"] = function () {
        (0x0, (R["currentTime"] = a7));
      }),
      (this["checkCurrentTime"] = function () {}),
      (this["play"] = function () {
        (R["play"](),
          (V = !0x1),
          (U = !0x0),
          (W = !0x1),
          (R["currentTime"] = a7),
          M["addClass"]("playing"),
          J["hideLoader"](),
          ac["start"](
            loopDuration * app["nbloopbonus"],
            !0x1,
          ),
          X["prepare"](a0),
          X["play"](a7),
          Q["addClass"]("show"));
      }),
      (this["stop"] = function (ad) {
        (M["removeClass"](
          "playing",
        ),
          loopOn &&
            J["found"] &&
            J["modeClick"](),
          U &&
            (X["stop"](),
            ac["stop"](!0x0)),
          J["stopAspiration"](),
          (V = !0x1),
          (U = !0x1),
          Q["removeClass"](H["ItAyJ"]));
      }),
      (this["pause"] = function () {
        (V && R["pause"](),
          U && (R["pause"](), X["pause"]()),
          W && Y["pause"](),
          ac["pause"]());
      }),
      (this["resume"] = function () {
        (V && R["play"](),
          U && (R["play"](), X["unpause"]()),
          W && Y["unpause"](),
          ac["resume"]());
      }),
      this["init"]());
  },
  SoundObject = function (j, k) {
    var q = {
      "PNYEK": function (N) {
        return N();
      },
      "DfYuP": function (N, O) {
        return N > O;
      },
      "EuZgf": function (N, O) {
        return N === O;
      },
      "lglrO": "user-guid",
      "puUqJ": function (N, O) {
        return N(O);
      },
      "oXeyu": "fJKWy",
    };
    var w,
      x,
      y,
      z,
      A,
      B = this,
      C = j,
      D = null,
      E = null,
      F = null,
      G = !0x1,
      H = !0x1,
      I = isIOS,
      J = !0x1,
      K = !0x1,
      L = I ? 0x0 : 0.0001,
      M = debugMute ? L : 0x1;
    ((this["getMute"] = function () {
      var N = {
        "Iggma": function (O, P) {
          return O(P);
        },
      };
      if ("OuwQK" === "lJyin") {
        "success" == j["state"]
          ? (Spinner["reset"](),
            D["addClass"]("success"),
            TweenMax["delayedCall"](0.6, function () {
              (unlock(), popupGlobalShare());
            }))
          : (boxDialog["open"](
              N["Iggma"](STR, "pop.shareErrorText"),
              STR("pop.shareErrorTitle"),
              [STR("bt.ok")],
              [
                function () {
                  Spinner["reset"]();
                },
              ],
            ),
            (formProcessing = !0x1),
            unlock());
      } else {
        return G;
      }
    }),
      (this["getDuration"] = function () {
        return null != E ? E["duration"] : 0x0;
      }),
      (this["getCurrentTime"] = function () {
        return null != D && null != D["context"]
          ? D["context"]["currentTime"]
          : 0x0;
      }),
      (this["setSilence"] = function () {
        ((M = L), (K = !0x0));
      }),
      (this["setVolume"] = function (N) {
        I
          ? (w["gain"]["value"] = N)
          : w["gain"]["setValueAtTime"](
              N,
              C["currentTime"],
            );
      }),
      (this["onComplete"] = function (N) {
        ((D["onended"] = N), (F = N));
      }),
      (this["prepare"] = function (N, O) {
        ((E = N),
          ((D = (C = contextAudio)["createBufferSource"]())[
            "buffer"
          ] = E),
          E["duration"],
          (w = C["createGain"]()));
        var P = 0x0 == O || G || K ? L : M;
        (B["setVolume"](P),
          D["connect"](w),
          w["connect"](
            C["destination"],
          ));
      }),
      (this["play"] = function (N, O) {
        ((J = !0x0),
          (x = q["PNYEK"](getTime)),
          (z =
            (z = q["DfYuP"](
              (z = decimal(N, 0x3) || 0x0),
              B["getDuration"](),
            )
              ? decimal(B["getDuration"](), 0x2) - 0.01
              : z) < 0x0
              ? 0x0
              : z),
          D["start"](0x0, z),
          !0x0 !== O || G || K || B["fadeIn"]());
      }),
      (this["stop"] = function (N) {
        q["EuZgf"](!0x0, N) || null === D || !J || K || G
          ? B["stopSource"]()
          : B["fadeOut"](!0x0);
      }),
      (this["stopSource"] = function () {
        if ("AlEax" === "HvTYD") {
          (notnull(j["guid"]) &&
            ((user["guid"] = j["guid"]),
            storage["setItem"](
              q["lglrO"],
              user["guid"],
            ),
            cloud["save"](
              "user-guid",
              user["guid"],
            )),
            notnull(j["djname"]) &&
              ((user["djname"] =
                j["djname"]),
              storage["setItem"](
                "user-djname",
                user["djname"],
              ),
              cloud["save"](
                "user-djname",
                user["djname"],
              )),
            notnull(j["lang"]) &&
              ((user["lang"] = j["lang"]),
              storage["setItem"](
                "user-lang",
                user["lang"],
              ),
              cloud["save"](
                "user-lang",
                user["lang"],
              )),
            (user = getUserInfo()));
        } else {
          (clearInterval(A),
            null != D &&
              J &&
              (isIOS && iosVersionNumber < 0x67
                ? D["noteOff"](0x0)
                : D["stop"](0x0),
              (D["onended"] = null)),
            (D = null),
            (w = null),
            H ||
              ((G = !0x1),
              (x = 0x0),
              (y = 0x0),
              (z = 0x0),
              (F = null),
              (J = !0x1)));
        }
      }),
      (this["fadeOut"] = function (N) {
        var O = !0x0 === N;
        I
          ? (clearInterval(A),
            (A = setInterval(function () {
              var P = decimal(
                w["gain"]["value"] - 0.15,
                0x1,
              );
              ((P = P <= L ? L : P),
                (w["gain"]["value"] = P),
                P <= L && (clearInterval(A), O && B["stopSource"]()));
            }, 0xa)))
          : (w["gain"]["setValueAtTime"](
              w["gain"]["value"],
              C["currentTime"],
            ),
            w["gain"][
              "exponentialRampToValueAtTime"
            ](L, C["currentTime"] + 0.025),
            O &&
              (D["stop"](
                C["currentTime"] + 0.025,
              ),
              (D["onended"] = B["stopSource"])));
      }),
      (this["fadeIn"] = function () {
        I
          ? (q["puUqJ"](clearInterval, A),
            (A = setInterval(function () {
              if ("ikMzR" === "ikMzR") {
                var N = decimal(
                  w["gain"]["value"] + 0.15,
                  0x1,
                );
                ((N = N >= M ? M : N),
                  (w["gain"]["value"] = N),
                  N >= M && clearInterval(A));
              } else {
                socialSharingOk("mail");
              }
            }, 0xa)))
          : (w["gain"]["setValueAtTime"](
              w["gain"]["value"],
              C["currentTime"],
            ),
            w["gain"][
              "exponentialRampToValueAtTime"
            ](M, C["currentTime"] + 0.025));
      }),
      (this["mute"] = function () {
        (null == D || K || B["fadeOut"](), (G = !0x0));
      }),
      (this["unmute"] = function () {
        (null == D || K || B["fadeIn"](), (G = !0x1));
      }),
      (this["pause"] = function () {
        if ("ueQkx" === q["oXeyu"]) {
          ((j["globalAlpha"] = 0x1 - V),
            j["drawImage"](
              _,
              pe,
              0x0,
              pe,
              le,
              A["posX"],
              A["posY"],
              re,
              ce,
            ));
        } else {
          ((H = !0x0), (y = getTime()), B["stop"]());
        }
      }),
      (this["unpause"] = function () {
        if (
          ((H = !0x1),
          this["prepare"](E, 0x0),
          null != D && (notnull(F) && (D["onended"] = F), J))
        ) {
          if ("GZkpJ" === "GZkpJ") {
            var N = y - x;
            ((N = N < 0x0 ? 0x0 : N),
              B["play"](z + N / 0x3e8, !0x0));
          } else {
            var P = device["model"]
              ["toLowerCase"]()
              ["split"](",")[0x0];
            return (
              Number(
                P["slice"](0x6, P["length"]),
              ) >= 0x8
            );
          }
        }
      }));
  },
  ClockObject = function (g) {
    var j = {
      "xivLA": function (L, M) {
        return L || M;
      },
      "Kfmyq": function (L, M) {
        return L - M;
      },
      "QxGrh": function (L, M) {
        return L * M;
      },
      "zTiwF": function (L, M) {
        return L - M;
      },
      "GfjCd": function (L, M) {
        return L / M;
      },
      "AARtJ": function (L, M) {
        return L(M);
      },
      "tvIlh": "OCVQP",
      "jyztG": function (L, M) {
        return L == M;
      },
      "RwkJM": function (L, M) {
        return L == M;
      },
    };
    var k,
      q,
      w,
      x,
      y,
      z,
      A,
      B,
      C,
      D,
      E,
      F = $("#" + g)[0x0]["getContext"]("2d"),
      G = 0x2 * Math["PI"],
      H = Math["PI"] / 0x2,
      I = !0x1,
      J = !0x1,
      K = 0x0;
    ((this["start"] = function (L, M) {
      if ("hMAHT" === "hMAHT") {
        ((A = isDarkMode()
          ? "#CCCCCC"
          : "#5A5A5A"),
          (F["strokeStyle"] = A),
          (I = !0x0),
          (J = !0x1),
          (E = M),
          (D = 0x64 / L),
          (C = getTime()));
      } else {
        notnull($focused) &&
          (notnull(focusList[focusPos]["onEnter"])
            ? focusList[focusPos]["onEnter"]()
            : notnull(focusList[focusPos]["toClick"])
              ? focusList[focusPos]["toClick"][
                  "trigger"
                ](evtClick["split"](" ")[0x0])
              : focusList[focusPos]["toFocus"][
                  "trigger"
                ](evtClick["split"](" ")[0x0]));
      }
    }),
      (this["stop"] = function (L) {
        ((I = !0x1),
          L
            ? F["clearRect"](
                q - y - z / 0x2,
                w - y - z / 0x2,
                0x2 * y + z,
                0x2 * y + z,
              )
            : ((J = !0x0), (k = E ? 0x0 : 0x1)));
      }),
      (this["pause"] = function () {
        K = getTime();
      }),
      (this["resume"] = function () {
        var L = getTime() - K;
        C += L;
      }),
      (this["render"] = function () {
        if (j["xivLA"](I, J)) {
          if (I) {
            var L = j["Kfmyq"](getTime(), C);
            B = j["QxGrh"](L, D) / 0x64;
          } else J && (B += 0.2 * (k - B));
          (B < 0.001 && (B = 0.001), B > 0.999 && (B = 0.999));
          var M = E ? -H : G * B - H,
            N = E ? G * B - H : -H;
          (F["clearRect"](
            j["zTiwF"](q, y) -
              j["GfjCd"](z, 0x2),
            w - y - z / 0x2,
            0x2 * y + z,
            0x2 * y + z,
          ),
            F["beginPath"](),
            F["arc"](q, w, y, M, N, !0x1),
            F["stroke"](),
            J &&
              ((0.001 != B && 0.999 != B) ||
                ((J = !0x1),
                F["clearRect"](
                  q - y - z / 0x2,
                  w - y - z / 0x2,
                  0x2 * y + z,
                  0x2 * y + z,
                ))));
        }
      }));
    ((this["checkAtEnd"] = function () {
      if ("BkIMZ" !== j["tvIlh"]) {
        !0x0;
      } else {
        var M = {
          "dZHlJ": function (O, P) {
            return O(P);
          },
        };
        g["preventDefault"]();
        var N = j["AARtJ"]($, this);
        preventAction(function () {
          M["dZHlJ"](clickBtCopyLink, N);
        });
      }
    }),
      (this["init"] = function (L, M, N, O, P, Q) {
        ((q = j["jyztG"](void 0x0, L) ? 0x0 : L),
          (w = j["RwkJM"](void 0x0, M) ? 0x0 : M),
          (x = void 0x0 == N ? 0x1 : N),
          (y = void 0x0 == O ? 0x12 : O),
          (z = void 0x0 == P ? 0x6 : P),
          (A = void 0x0 == Q ? "#FFFFFF" : Q),
          (F["lineWidth"] = z),
          (F["strokeStyle"] = A),
          (F["globalAlpha"] = x));
      }));
  },
  ReadingBar = function (g, j, k) {
    var q = {
      "guiva": function (I, J) {
        return I(J);
      },
      "yfoiy": function (I, J) {
        return I == J;
      },
      "xORad": "ogg",
      "lGxIg": "Incredibox needs to run from<br>your Steam library.<br>Thanks for your support!",
      "lQybD": function (I, J) {
        return I + J;
      },
      "ethZk": "froze",
      "onobP": "record",
      "qHfyp": function (I) {
        return I();
      },
      "UVLhI": function (I) {
        return I();
      },
      "dambx": function (I, J) {
        return I != J;
      },
      "TuZzC": "#36B460",
      "obHIN": function (I, J) {
        return I / J;
      },
      "rZviQ": "#reading-marker",
      "nxfzo": function (I, J) {
        return I + J;
      },
    };
    var v,
      w = this,
      x = $(g),
      y = $("#reading-buffer", x),
      z = $cntRecord["find"]("#t-spent"),
      A = $cntRecord["find"]("#t-duration"),
      B = "00:00",
      C = !0x1,
      D = 0x0,
      E = "record",
      F = secToText(
        app["looptime"] * app["recmaxloop"],
      ),
      G = 0x0,
      H = 0x0;
    ((this["minLoop"] = j),
      (this["maxLoop"] = k),
      (this["maxTime"] = 0x0),
      (this["cntLoop"] = 0x0),
      (this["bonusList"] = []),
      (this["isFinished"] = function () {
        return (
          this["cntLoop"] ==
          this["maxLoop"]
        );
      }),
      (this["isLastLoop"] = function () {
        var I = {
          "JCvqP": function (J, K) {
            return q["guiva"](J, K);
          },
          "vbTcU": "param-hdef",
          "mIdPc": function (J, K) {
            return q["yfoiy"](J, K);
          },
          "hCvpC": "mini",
          "JqHEb": q["xORad"],
          "GqtCO": "appDesktop",
          "ZmeJU": function (J, K) {
            return J(K);
          },
          "lvQci": q["lGxIg"],
        };
        if ("hKWeZ" !== "hKWeZ") {
          if (
            ((hasNetwork = networkState()),
            (machine = getDeviceInfo(!0x0)),
            (user = getUserInfo()),
            "undefined" != typeof device
              ? (trustAppMobile = !0x0)
              : (getScreenSize(),
                (isOSX =
                  "mac os x" ==
                  machine["osName"]),
                (isIOS =
                  "ios" ==
                  machine["osName"]),
                (isWin =
                  "windows" == machine["osName"]),
                (isAndroid =
                  "android" ==
                  machine["osName"]),
                (isiPod =
                  -0x1 !=
                  machine["deviceModel"]["indexOf"](
                    "ipod",
                  )),
                (isiPhone =
                  -0x1 !=
                  machine["deviceModel"]["indexOf"](
                    "iphone",
                  )),
                (isiPhone5 =
                  isiPhone && 0x5 == machine["deviceNumber"])),
            (isiPhone4s = checkiPhone4s()),
            (isiPhoneX = checkiPhoneX()),
            (isiPad = checkiPad()),
            (isiPadPro = checkiPadPro()),
            (isiPadProBig = checkiPadProBig()),
            (isiPadMini = checkiPadMini()),
            (isRetina = checkRetina()),
            (isMobile = checkMobile()),
            (isMiniDevice = checkMiniDevice()),
            appDesktop)
          )
            if (
              I["JCvqP"](
                notnull,
                storage["getItem"](I["vbTcU"]),
              )
            )
              ((assetSize = storage["getItem"](
                I["vbTcU"],
              )),
                (animeSize = storage["getItem"](
                  I["vbTcU"],
                )));
            else {
              var K =
                  _electron["os"]["totalmem"]() /
                  0x100000 /
                  0x3e8,
                L =
                  _electron["os"]["cpus"]()[0x0][
                    "speed"
                  ] / 0x3e8;
              K > 0x5 &&
                L > 2.6 &&
                isRetina &&
                ((assetSize = "hd"),
                (animeSize = "hd"),
                storage["setItem"](
                  "param-hdef",
                  "hd",
                ));
            }
          if (
            ((isAssetHD = I["mIdPc"]("hd", assetSize)),
            (isAnimeHD = "hd" == animeSize),
            ("hd" != assetSize &&
              I["hCvpC"] != assetSize) ||
              $("img")["each"](function (M) {
                var N = $(this)["attr"](
                  "src",
                );
                if (
                  "svg" !=
                  N["split"](".")[0x1]
                ) {
                  var O = "hd" == assetSize ? nameToHD(N) : nameToMini(N);
                  $(this)["attr"]("src", O);
                }
              }),
            appBrowser &&
              ((sndtype = checkAudioFormat(I["JqHEb"])
                ? "ogg"
                : sndtype),
              (vidtype =
                "mozilla firefox" ==
                  machine["browserName"] &&
                machine["browserVersion"] <= 0x30
                  ? "webm"
                  : "mp4")),
            setPointerEvent(),
            appDesktop &&
              ($("body")["addClass"](
                "appDesktop",
              ),
              document["body"]["classList"][
                "add"
              ](I["GqtCO"]),
              document["body"]["classList"][
                "add"
              ]("noPadding")),
            !appBrowser ||
              appBrowserDemo ||
              appBrowserExpo ||
              ($("body")["addClass"](
                "appBrowser",
              ),
              $("body")["addClass"](
                "noPadding",
              )),
            appBrowserDemo &&
              ($("body")["addClass"](
                "appBrowserDemo",
              ),
              I["ZmeJU"]($, "body")[
                "addClass"
              ]("fluid")),
            appMobile &&
              $("body")["addClass"](
                "fluid",
              ),
            isMouseDevice &&
              !isTouchDevice &&
              $("body")["addClass"](
                "mouseEvent",
              ),
            hasHBI &&
              $("body")["addClass"](
                "hasHBI",
              ),
            isiPhoneX &&
              $("body")["addClass"](
                "iPhoneX",
              ),
            isiPhone4s &&
              $("body")["addClass"](
                "iPhone4s",
              ),
            isOpera &&
              $("body")["addClass"](
                "isOpera",
              ),
            trustAppDesktop &&
              "steam" == store &&
              "YXJw" !=
                btoa(
                  _electron["app"][
                    "commandLine"
                  ]["getSwitchValue"]("arg"),
                ))
          )
            throw (
              new BoxDialog("#pop-dialog")[
                "open"
              ](
                I["lvQci"],
                "&#129488;",
                [],
                !0x0,
                !0x0,
              ),
              new Error("Please connect to your Steam account")
            );
        } else {
          return (
            this["cntLoop"] + 0x1 == this["maxLoop"]
          );
        }
      }),
      (this["open"] = function (I, J) {
        return (
          (E = I),
          w["createRecordBlock"](J),
          (w["cntLoop"] = 0x0),
          (w["maxTime"] =
            "record" == E
              ? F
              : secToText(
                  w["maxLoop"] * app["looptime"],
                )),
          y["css"]({
            "transform":
              "scaleX(0)",
          }),
          (B = "00:00"),
          z["text"](B),
          A["text"](
            q["lQybD"](
              " / ",
              w["maxTime"],
            ),
          ),
          (G = 0x0),
          (H = 0x64 / readingBar["maxLoop"]),
          x["addClass"]("open"),
          $cntRecord["addClass"]("fadeIn"),
          w
        );
      }),
      (this["close"] = function () {
        return (
          removeTransition(
            x,
            "open",
            "transform",
            function () {
              (y["removeClass"]("progress"),
                $("#reading-marker")["empty"](),
                $("#reading-marker-bonus")["empty"](),
                (w["bonusList"] = []));
            },
          ),
          $cntRecord["removeClass"](
            "fadeIn cssdelay",
          ),
          w
        );
      }),
      (this["start"] = function () {
        return (
          (C = !0x0),
          (w["cntLoop"] = 0x0),
          (D = 0x0),
          "record" == E
            ? recordMix["start"]()
            : replayMix["start"](),
          w["render"](),
          (G = Math["floor"](D + v) / w["maxLoop"]),
          y["css"]({
            "transform":
              "scaleX(" + G / 0x64 + ")",
            "animation-duration":
              decimal(
                (w["maxLoop"] * app["looptime"]) /
                  0x3e8,
                0x2,
              ) + "s",
          }),
          y["addClass"]("progress"),
          w
        );
      }),
      (this["stop"] = function () {
        return (
          (C = !0x1),
          "record" == E
            ? recordMix["stop"]()
            : replayMix["stop"](),
          w
        );
      }),
      (this["froze"] = function () {
        y["addClass"]("froze");
      }),
      (this["seek"] = function (I) {
        ((w["cntLoop"] = I),
          y["removeClass"]("progress"),
          resetAnimationCSS(y[0x0]),
          y["css"]({
            "transform":
              "scaleX(" +
              (H * w["cntLoop"]) / 0x64 +
              ")",
          }),
          w["render"]());
      }),
      (this["unfroze"] = function () {
        (y["css"]({
          "transform": q["lQybD"](
            "scaleX(" +
              (H * w["cntLoop"]) / 0x64,
            ")",
          ),
          "animation-duration":
            decimal(
              ((w["maxLoop"] - w["cntLoop"]) *
                app["looptime"]) /
                0x3e8,
              0x2,
            ) + "s",
        }),
          y["removeClass"](q["ethZk"])[
            "addClass"
          ]("progress"));
      }),
      (this["openBig"] = function () {
        if ("eaUij" === "eaUij") {
          x["addClass"]("seeking");
        } else {
          return !0x1;
        }
      }),
      (this["openNormal"] = function () {
        x["removeClass"](
          "seeking",
        );
      }),
      (this["loop"] = function () {
        return (
          w["cntLoop"]++,
          (D += v),
          w["isFinished"]()
            ? q["onobP"] == E
              ? q["qHfyp"](stopRecordMode)
              : stopReplayMode()
            : q["onobP"] == E
              ? recordMix["loop"]()
              : replayMix["loop"](),
          w
        );
      }),
      (this["render"] = function () {
        if (C) {
          v = pctMetronome;
          var I = secToText(
            q["UVLhI"](getTimeSpent) +
              loopDuration * w["cntLoop"],
          );
          q["dambx"](B, I) &&
            ((B = I), z["text"](B));
        }
      }),
      (this[
        "createRecordBlock"
      ] = function (I) {
        var J =
            "record" == E
              ? "#D20A0A"
              : isMiniPlayer
                ? "#2C86FE"
                : q["TuZzC"],
          K =
            "record" == E
              ? decimal(
                  w["minLoop"] /
                    w["maxLoop"],
                  0x2,
                )
              : 0x0;
        if (
          ($("#reading-block", x)["css"]({
            "transform":
              "scale(" + K + ", 1)",
          }),
          $($cntRecord)["css"]({
            "color": J,
          }),
          y["css"]({
            "background-color":
              J,
          }),
          !0x0 === I)
        ) {
          var L = "",
            M = q["obHIN"](
              parseFloat(
                $incredibox["css"](
                  "width",
                ),
              ),
              w["maxLoop"],
            ),
            N = 0x0;
          for (N = 0x0; N < w["maxLoop"]; N++) {
            L += q["lQybD"](
              "<div class='marker' style='left:" +
                M * N,
              "px'></div>",
            );
          }
          for (
            $(q["rZviQ"])["html"](L),
              L = "",
              "",
              N = 0x0;
            N <
            w["bonusList"][
              "length"
            ];
            N++
          ) {
            L += q["nxfzo"](
              "<div class='marker' style='left:" +
                M * w["bonusList"][N]["loopIndex"] +
                "px; width:" +
                M,
              "px'></div>",
            );
          }
          $(
            "#reading-marker-bonus",
          )["html"](L);
        }
      }),
      this["createRecordBlock"]());
  },
  RenderRAF = function (c, d) {
    var f = {
      "YfMPv": function (p, q) {
        return p / q;
      },
    };
    var g,
      h,
      j = c || -0x1,
      k = d || function () {},
      l = !0x1;
    function m() {
      if (l) return !0x1;
      ((g = requestAnimationFrame(m)), k());
    }
    ((this["start"] = function (p) {
      ((l = !0x1),
        0x0,
        f["YfMPv"](0x3e8, (j = p || j)),
        (h = Date["now"]()),
        h,
        m());
    }),
      (this["stop"] = function () {
        ((l = !0x0), cancelAnimationFrame(g));
      }));
  },
  Spinner = {
    "$bt": null,
    "$svg": null,
    "xlink": "",
    "add": function (c) {
      notnull(c) &&
        ((this["$bt"] = c),
        (this["$svg"] = this["$bt"][
          "find"
        ]("svg use")),
        this["$svg"]["length"] > 0x0 &&
          ((this["xlink"] = this["$svg"][
            "attr"
          ]("xlink:href")),
          this["$svg"]["attr"](
            "xlink:href",
            "#ic-loader",
          )),
        this["$bt"]["addClass"](
          "spin",
        ));
    },
    "reset": function () {
      (notnull(this["$bt"]) &&
        this["$bt"][
          "removeClass"
        ]("spin"),
        notnull(this["$svg"]) &&
          this["$svg"]["length"] > 0x0 &&
          this["$svg"]["attr"](
            "xlink:href",
            this["xlink"],
          ),
        (this["$bt"] = null),
        (this["$svg"] = null),
        (this["xlink"] = ""));
    },
  };
function CanvasObj(c) {
  var d,
    f = this;
  return (
    (this["id"] = c),
    (this["div"] = document["getElementById"](c)),
    (this["context"] =
      this["div"]["getContext"]("2d")),
    (this["width"] =
      this["div"][
        "offsetWidth"
      ]),
    (this["height"] =
      this["div"]["offsetHeight"]),
    (this["saveImage"] = function () {
      d = f["context"]["getImageData"](
        0x0,
        0x0,
        f["width"],
        f["height"],
      );
    }),
    (this["showImage"] = function () {
      (f["clear"](),
        f["context"]["putImageData"](d, 0x0, 0x0));
    }),
    (this["clear"] = function () {
      f["context"]["clearRect"](
        0x0,
        0x0,
        f["width"],
        f["height"],
      );
    }),
    this
  );
}
function estimateSpeed() {}
var $focused,
  $visibleScroll,
  focusList = [],
  focusPos = -0x1,
  focusHistory = [];
function initFocusEvent() {
  appBrowserExpo ||
    (document[
      "addEventListener"
    ]("keydown", keyDown, !0x1),
    $(document)["on"](evtPress, removeFocus));
}
function killFocusEvent() {
  appBrowserExpo ||
    (document["removeEventListener"](
      "keydown",
      keyDown,
      !0x1,
    ),
    $(document)["off"](evtPress, removeFocus));
}
function keyDown(c) {
  var d = {
    "icEtd": function (g, h) {
      return g == h;
    },
  };
  var f = c["key"]["toLowerCase"]();
  (c["shiftKey"] && 0x9 == c["keyCode"]) ||
    (0x9 == c["keyCode"] && c["preventDefault"](),
    0x1b == c["keyCode"] && c["preventDefault"](),
    d["icEtd"](0x26, c["keyCode"]) &&
      c["preventDefault"](),
    0x28 == c["keyCode"] && c["preventDefault"](),
    $("input")["is"](":focus") ||
      (0xd == c["keyCode"] && c["preventDefault"](),
      0x25 == c["keyCode"] && c["preventDefault"](),
      0x27 == c["keyCode"] && c["preventDefault"]()),
    hitKey(f));
}
function nextFocus() {
  var c = { "rjLox": "smooth" };
  if (
    (focusPos++,
    "playlist-boxline" ==
      focusHistory[focusHistory["length"] - 0x1])
  ) {
    focusPos =
      focusPos > focusList["length"] - 0x1
        ? focusList["length"] - 0x1
        : focusPos;
    var d = $visibleScroll["find"](
      ".line.focused",
    )["index"]();
    d > 0x0 &&
      $visibleScroll[0x0]["scroll"]({
        "top": 0x74 * d,
        "left": 0x0,
        "behavior": c["rjLox"],
      });
  } else
    focusPos =
      focusPos > focusList["length"] - 0x1 ? 0x0 : focusPos;
  addFocus();
}
function prevFocus() {
  if (
    (focusPos--,
    "playlist-boxline" ==
      focusHistory[focusHistory["length"] - 0x1])
  ) {
    focusPos = focusPos < 0x0 ? 0x0 : focusPos;
    var c = $visibleScroll["find"](".line.focused")[
      "index"
    ]();
    c > 0x0 &&
      $visibleScroll[0x0]["scroll"]({
        "top": 0x74 * c - 0xe8,
        "left": 0x0,
        "behavior": "smooth",
      });
  } else
    focusPos =
      focusPos < 0x0 ? focusList["length"] - 0x1 : focusPos;
  addFocus();
}
function addFocus(c) {
  var d = {
    "BEuGS": function (f, g) {
      return f(g);
    },
    "BBhBr": "focused",
  };
  (notnull($focused) &&
    ($focused["removeClass"]("focused"),
    ($focused = null)),
    d["BEuGS"](notnull, c) && (focusPos = c),
    focusList["length"] > 0x0 &&
      ($focused = focusList[focusPos]["toFocus"])[
        "addClass"
      ](d["BBhBr"]));
}
function removeFocus() {
  notnull($focused) &&
    ($focused["removeClass"]("focused"),
    ($focused = null),
    (focusPos = -0x1));
}
function enterFocus() {
  notnull($focused) &&
    (notnull(focusList[focusPos]["onEnter"])
      ? focusList[focusPos]["onEnter"]()
      : notnull(focusList[focusPos]["toClick"])
        ? focusList[focusPos]["toClick"]["trigger"](
            evtClick["split"](" ")[0x0],
          )
        : focusList[focusPos]["toFocus"][
            "trigger"
          ](evtClick["split"](" ")[0x0]));
}
function deleteFocus() {
  if (
    "popup-menu-exit" ==
    focusHistory[focusHistory["length"] - 0x1]
  )
    return !0x1;
  (notnull($focused) &&
    ($focused["removeClass"](
      "focused",
    ),
    ($focused = null)),
    (focusList = []),
    (focusPos = -0x1));
}
function hitKey(c) {
  var d = {
    "buJdq": "enter",
    "leanN": "pop-safe-code",
    "HMyXU": function (f, g) {
      return f == g;
    },
    "AQUAu": function (f, g) {
      return f == g;
    },
    "fyAGp": "span.icon",
    "ISFPS": function (f, g) {
      return f - g;
    },
    "gqANu": function (f, g) {
      return f !== g;
    },
    "pXIAX": function (f) {
      return f();
    },
    "QeZeF": ":focus",
    "zPMQP": function (f, g) {
      return f - g;
    },
  };
  switch (c) {
    case "tab":
      ($("input")["is"](":focus") &&
        blurAll(),
        nextFocus());
      break;
    case d["buJdq"]:
      if (
        isnull($focused) &&
        "pop-safe-code" ==
          focusHistory[focusHistory["length"] - 0x1]
      )
        return (
          focusList[0xa]["toFocus"]["trigger"](
            evtClick["split"](" ")[0x0],
          ),
          !0x1
        );
      ($("input")["hasClass"](
        "focused",
      ) &&
        $("input")["is"](":focus") &&
        (blurAll(), nextFocus()),
        enterFocus());
      break;
    case "escape":
      if ($("input")["is"](":focus"))
        return (blurAll(), !0x1);
      if (appDesktop)
        return (
          removeFocus(),
          boxMenu["isOpen"]()
            ? (boxMenu["close"](), !0x1)
            : (popupMenuExit(), !0x1)
        );
      if (notnull($focused)) return (removeFocus(), !0x1);
      if (pageApp && pause) return !0x1;
      if (boxDialog["isOpen"]()) return !0x1;
      if (pageApp && $lockAll["hasClass"]("show"))
        return !0x1;
      if (
        d["leanN"] ==
        focusHistory[focusHistory["length"] - 0x1]
      )
        return (boxPopup["close"](), !0x1);
      if (
        "popup-album" ==
        focusHistory[focusHistory["length"] - 0x1]
      )
        return (boxAlbum["close"](), !0x1);
      if (
        d["HMyXU"](
          "popup-switch",
          focusHistory[focusHistory["length"] - 0x1],
        )
      )
        return (boxSwitch["close"](), !0x1);
      if (boxInfo["isOpen"]())
        return (
          d["AQUAu"](
            "popup-info",
            focusHistory[focusHistory["length"] - 0x1],
          )
            ? boxInfo["close"]()
            : createFocus("popup-info", 0x0),
          !0x1
        );
      if (boxParam["isOpen"]())
        return (
          "popup-param" ==
          focusHistory[focusHistory["length"] - 0x1]
            ? boxParam["close"]()
            : createFocus("popup-param", 0x0),
          !0x1
        );
      if (pageApp && boxPopup["isOpen"]())
        return (
          boxPopup["$popup"][
            "hasClass"
          ]("action") ||
          boxPopup["$popup"]["hasClass"](
            "action-back",
          )
            ? boxPopup["$popup"]
                ["find"](d["fyAGp"])
                ["trigger"](
                  evtClick["split"](" ")[0x0],
                )
            : boxPopup["close"](),
          !0x1
        );
      if (pageApp && $mixlist["isOpen"]()) {
        if (
          "playlist-line-open" ==
          focusHistory[focusHistory["length"] - 0x1]
        )
          return (
            $lineOpened["trigger"](
              evtPress["split"](" ")[0x0],
            )["trigger"](
              evtPressEnd["split"](" ")[0x0],
            ),
            !0x1
          );
        if (
          "playlist-boxline" ==
          focusHistory[
            d["ISFPS"](
              focusHistory["length"],
              0x1,
            )
          ]
        )
          return (
            createFocus(
              "popup-playlist",
              0x0,
            ),
            !0x1
          );
        if (
          "playlist-boxfilter" ==
          focusHistory[focusHistory["length"] - 0x1]
        )
          return (createFocus("popup-playlist", 0x0), !0x1);
        if (
          "popup-playlist" ==
          focusHistory[focusHistory["length"] - 0x1]
        )
          return (closePlaylist(), !0x1);
      }
      break;
    case " ":
      !(pageApp && onGame && loopOn) ||
        $lockAll["hasClass"]("show") ||
        (d["gqANu"](void 0x0, boxMenu) &&
          boxMenu["isOpen"]()) ||
        $btClock["trigger"](
          evtClick["split"](" ")[0x0],
        );
      break;
    case "arrowright":
      $("input")["is"](":focus") ||
        nextFocus();
      break;
    case "arrowleft":
      $("input")["is"](":focus") ||
        d["pXIAX"](prevFocus);
      break;
    case "arrowdown":
      $("input")["is"](d["QeZeF"]) ||
        nextFocus();
      break;
    case "arrowup":
      $("input")["is"](d["QeZeF"]) ||
        prevFocus();
      break;
    case "1":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x0]["toFocus"][
          "trigger"
        ](evtClick["split"](" ")[0x0]);
      break;
    case "2":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x1]["toFocus"][
          "trigger"
        ](evtClick["split"](" ")[0x0]);
      break;
    case "3":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x2]["toFocus"]["trigger"](
          evtClick["split"](" ")[0x0],
        );
      break;
    case "4":
      "pop-safe-code" ==
        focusHistory[
          d["zPMQP"](
            focusHistory["length"],
            0x1,
          )
        ] &&
        focusList[0x3]["toFocus"]["trigger"](
          evtClick["split"](" ")[0x0],
        );
      break;
    case "5":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x4]["toFocus"]["trigger"](
          evtClick["split"](" ")[0x0],
        );
      break;
    case "6":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x5]["toFocus"][
          "trigger"
        ](evtClick["split"](" ")[0x0]);
      break;
    case "7":
      d["leanN"] ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x6]["toFocus"]["trigger"](
          evtClick["split"](" ")[0x0],
        );
      break;
    case "8":
      d["leanN"] ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x7]["toFocus"][
          "trigger"
        ](evtClick["split"](" ")[0x0]);
      break;
    case "9":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x8]["toFocus"]["trigger"](
          evtClick["split"](" ")[0x0],
        );
      break;
    case "0":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        focusList[0x9]["toFocus"][
          "trigger"
        ](evtClick["split"](" ")[0x0]);
      break;
    case "backspace":
      "pop-safe-code" ==
        focusHistory[focusHistory["length"] - 0x1] &&
        boxPopup["$popup"]
          ["find"](".text")
          ["text"]("_ _ _ _");
  }
}
function createFocus(c, d, f) {
  var g = {
    "lsrwz": function (r, u) {
      return r != u;
    },
    "Aadcb": function (r, u) {
      return r(u);
    },
    "NNwvq": function (r, u) {
      return r(u);
    },
    "HkrJJ": function (r, u) {
      return r === u;
    },
    "frave": ".bt.search",
    "shKpg": ".bck",
    "aqjkO": function (r, u) {
      return r(u);
    },
    "oOEXx": function (r, u) {
      return r == u;
    },
    "vGEJL": function (r, u) {
      return r == u;
    },
    "MPBmg": function (r, u) {
      return r == u;
    },
    "uVOYx": "mode-replay",
    "heJXx": ".box-bt-haut .bt",
    "hoxEg": "span.icon",
    "DBnVo":
      "playlist-line-open",
  };
  var h =
    "7|2|4|6|5|8|0|3|1"[
      "split"
    ]("|");
  var j = 0x0;
  while (!![]) {
    switch (h[j++]) {
      case "0":
        var k = [];
        continue;
      case "1":
        ((focusList = k),
          g["lsrwz"](
            c,
            focusHistory[focusHistory["length"] - 0x1],
          ) && focusHistory["push"](c),
          focusHistory["length"] > 0x5 &&
            focusHistory["shift"](),
          g["Aadcb"](notnull, d) && addFocus(d),
          notnull(f) && (focusPos = f));
        continue;
      case "2":
        if (
          appDesktop &&
          boxMenu["isOpen"]() &&
          "popup-menu-exit" != c
        )
          return (
            removeInArray("popup-menu-exit", focusHistory),
            focusHistory["push"](c),
            focusHistory["push"]("popup-menu-exit"),
            !0x1
          );
        continue;
      case "3":
        for (var l in focusList)
          isVisible(focusList[l]) && k["push"](focusList[l]);
        continue;
      case "4":
        if (
          boxDialog["isOpen"]() &&
          "popup-dialog" != c
        )
          return (
            removeInArray(
              "popup-dialog",
              focusHistory,
            ),
            focusHistory["push"](c),
            focusHistory["push"]("popup-dialog"),
            !0x1
          );
        continue;
      case "5":
        if (
          ("popup-dialog" == c &&
            g["NNwvq"]($, "#pop-dialog .bt-mini")[
              "each"
            ](function (r) {
              focusList["push"]({
                "toFocus": $(this),
              });
            }),
          "popup-playlist" == c &&
            g["NNwvq"]($, "#mixlist .tabbox .tab")[
              "each"
            ](function (r) {
              focusList["push"]({
                "toFocus": $(this),
              });
            }),
          "playlist-boxfilter" == c)
        ) {
          var m = $("#mixlist .boxfilter:visible");
          (m["find"](".bt-mini")[
            "each"
          ](function (r) {
            focusList["push"]({
              "toFocus": $(this),
            });
          }),
            g["HkrJJ"](
              "searchbox",
              m["attr"]("id"),
            ) &&
              (focusList["push"]({
                "toFocus": m["find"](
                  ".formline input",
                ),
                "onEnter": function () {
                  m["find"](".formline input")[
                    "focus"
                  ]();
                },
              }),
              focusList["push"]({
                "toFocus": m["find"](
                  g["frave"],
                )["find"](".bck"),
                "toClick": m["find"](
                  ".bt.search",
                ),
              })));
        }
        continue;
      case "6":
        if (
          (deleteFocus(),
          appDesktop &&
            "popup-menu-exit" ==
              c &&
            (boxMenu["$popup"]
              ["find"](".bt-mini")
              ["each"](function (r) {
                focusList["push"]({
                  "toFocus": $(this),
                });
              }),
            focusList["push"]({
              "toFocus": boxMenu[
                "$popup"
              ]["find"]("span.icon"),
            })),
          pageApp &&
            "home" == c &&
            ($homeBtAlbum["length"] > 0x0 &&
              focusList["push"]({
                "toFocus":
                  $homeBtAlbum["find"](".bck"),
                "toClick": $homeBtAlbum,
              }),
            focusList["push"]({
              "toFocus":
                $homeBtInfo["find"](".bck"),
              "toClick": $homeBtInfo,
            }),
            focusList["push"]({
              "toFocus": $homeBtParam["find"](
                ".bck",
              ),
              "toClick": $homeBtParam,
            }),
            focusList["push"]({
              "toFocus": $homeBtSwitch[
                "find"
              ](g["shKpg"]),
              "toClick": $homeBtSwitch,
            }),
            focusList["push"]({
              "toFocus": $homeBtPlay[
                "find"
              ](".bck"),
              "onEnter": function () {
                $homeBtPlay["trigger"](
                  "click",
                );
              },
            }),
            focusList["push"]({
              "toFocus":
                $homeBtList["find"](".bck"),
              "onEnter": function () {
                $homeBtList["trigger"](
                  "click",
                );
              },
            })),
          "popup-album" == c &&
            focusList["push"]({
              "toFocus": $("#bt-album"),
            }),
          "popup-info" == c &&
            g["aqjkO"]($, "#pop-info .box-tab .tab")[
              "each"
            ](function (r) {
              focusList["push"]({
                "toFocus": $(this),
              });
            }),
          "pop-tuto" == c &&
            $("#pop-info #pop-tuto .bt")["each"](
              function (r) {
                focusList["push"]({
                  "toFocus": $(this)[
                    "find"
                  ](".bck"),
                  "toClick": $(this),
                });
              },
            ),
          "pop-credit" == c &&
            $("#pop-info #pop-credit .bt-mini")["each"](
              function (r) {
                focusList["push"]({
                  "toFocus": $(this),
                });
              },
            ),
          "pop-follow" == c &&
            ($(
              "#pop-info #pop-follow .bt",
            )["each"](function (r) {
              focusList["push"]({
                "toFocus": $(this)[
                  "find"
                ](".bck"),
                "toClick": $(this),
              });
            }),
            focusList["push"]({
              "toFocus": $(
                "#pop-info #pop-follow #img-shop",
              ),
            })),
          "popup-param" == c &&
            $(
              "#pop-param .box-tab .tab",
            )["each"](function (r) {
              focusList["push"]({
                "toFocus": $(this),
              });
            }),
          g["oOEXx"]("pop-language", c) &&
            $("#pop-param #pop-language .bt-mini")["each"](
              function (r) {
                focusList["push"]({
                  "toFocus": $(this),
                });
              },
            ),
          "pop-setting" == c &&
            $(
              "#pop-param #pop-setting .bt-mini",
            )["each"](function (r) {
              focusList["push"]({
                "toFocus": $(this),
              });
            }),
          "pop-safe-code" == c &&
            (boxPopup["$popup"]
              ["find"](".bt-mini")
              ["each"](function (r) {
                focusList["push"]({
                  "toFocus": $(this),
                });
              }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"]("span.icon"),
            })),
          "index-select" == c &&
            ($(
              "#sp-select .icon:not(.open)",
            )["each"](function (r) {
              focusList["push"]({
                "toFocus": $(this)[
                  "find"
                ](q["OIAQS"]),
                "toClick": $(this),
              });
            }),
            focusList["push"]({
              "toFocus": $("#home-bt-info")[
                "find"
              ](".bck"),
              "toClick": $("#home-bt-info"),
            }),
            focusList["push"]({
              "toFocus": $("#home-bt-param")[
                "find"
              ](".bck"),
              "toClick": $("#home-bt-param"),
            })),
          "popup-switch" == c &&
            $(
              "#sp-select .icon:not(.open)",
            )["each"](function (r) {
              focusList["push"]({
                "toFocus": $(this)[
                  "find"
                ](".img"),
                "toClick": $(this),
              });
            }),
          g["vGEJL"]("toolbar", c) &&
            (focusList["push"]({
              "toFocus": $btTool[
                "find"
              ](g["shKpg"]),
              "toClick": $btTool,
            }),
            focusList["push"]({
              "toFocus": $btClock,
            })),
          "toolbar-open" == c &&
            g["aqjkO"]($, "#game #box-bt1 .bt")[
              "each"
            ](function (r) {
              focusList["push"]({
                "toFocus": $(this)[
                  "find"
                ](".bck"),
                "toClick": $(this),
              });
            }),
          "game-paused" == c &&
            ("visible" ==
            $lockPause["css"](
              "visibility",
            )
              ? focusList["push"]({
                  "toFocus": $lockPause[
                    "find"
                  ]("#bt-resume"),
                  "toClick": $lockPause,
                })
              : focusList["push"]({
                  "toFocus": $btClock,
                })),
          g["MPBmg"](g["uVOYx"], c) &&
            (focusList["push"]({
              "toFocus": $btTool[
                "find"
              ](".bck"),
              "toClick": $btTool,
            }),
            focusList["push"]({
              "toFocus": $btClock,
            }),
            "visible" ===
            $btSave["css"]("visibility")
              ? focusList["push"]({
                  "toFocus": $btSave[
                    "find"
                  ](".bck"),
                  "toClick": $btSave,
                })
              : $btLike["is"](":visible") &&
                focusList["push"]({
                  "toFocus": $btLike[
                    "find"
                  ](".bck"),
                  "toClick": $btLike,
                })),
          "popup-record-complete" == c &&
            (boxPopup["$popup"]
              ["find"](".box-bt-haut .bt")
              ["each"](function (r) {
                focusList["push"]({
                  "toFocus":
                    $(this)["find"](".bck"),
                  "toClick": q["jDDto"](
                    $,
                    this,
                  ),
                });
              }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"](
                "span.icon",
              ),
            })),
          "popup-save-form" == c &&
            (boxPopup["$popup"]
              ["find"](".formzone .formline input")
              ["each"](function (r) {
                var u = $(this);
                focusList["push"]({
                  "toFocus": u,
                  "onEnter": function () {
                    var v = u["val"]()["length"];
                    (u["focus"](),
                      u[0x0][
                        "setSelectionRange"
                      ](v, v));
                  },
                });
              }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"](".bt-onofftext"),
            }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]
                ["find"](
                  ".bt.valid",
                )
                ["find"](".bck"),
              "toClick": boxPopup[
                "$popup"
              ]["find"](".bt.valid"),
            }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"]("span.icon"),
            })),
          "popup-mix-saved" == c &&
            (boxPopup["$popup"]
              ["find"](g["heJXx"])
              ["each"](function (r) {
                focusList["push"]({
                  "toFocus": $(this)[
                    "find"
                  ](".bck"),
                  "toClick": $(this),
                });
              }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"]("span.icon"),
            })),
          "popup-global-share" == c &&
            (boxPopup["$popup"]
              ["find"](".box-bt-haut .bt")
              ["each"](function (r) {
                focusList["push"]({
                  "toFocus": $(this)["find"](
                    ".bck",
                  ),
                  "toClick": $(this),
                });
              }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"](g["hoxEg"]),
            })),
          "popup-email-form" == c &&
            (boxPopup["$popup"]
              ["find"](
                ".formzone .formline input",
              )
              ["each"](function (r) {
                var u = $(this);
                focusList["push"]({
                  "toFocus": u,
                  "onEnter": function () {
                    var v = u["val"]()["length"];
                    (u["focus"](),
                      u[0x0]["setSelectionRange"](v, v));
                  },
                });
              }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]
                ["find"](".bt.valid")
                ["find"](".bck"),
              "toClick": boxPopup[
                "$popup"
              ]["find"](
                ".bt.valid",
              ),
            }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"]("span.icon"),
            })),
          "popup-convert-mix" == c &&
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"]("span.icon"),
            }),
          "popup-convert-mix-ready" ==
            c)
        ) {
          var p = boxPopup["$popup"][
            "find"
          ]("#bt-save-file");
          (focusList["push"]({
            "toFocus": p["find"](
              ".bck",
            ),
            "onEnter": function () {
              p[0x0]["click"]();
            },
          }),
            focusList["push"]({
              "toFocus": boxPopup[
                "$popup"
              ]["find"](
                "span.icon",
              ),
            }));
        }
        continue;
      case "7":
        var q = {
          "OIAQS": ".img",
          "jDDto": function (r, u) {
            return r(u);
          },
        };
        continue;
      case "8":
        ("playlist-boxline" == c &&
          ($visibleScroll = $("#mixlist .scroll:visible"))
            ["find"](".line")
            ["each"](function (r) {
              var u = $(this);
              focusList["push"]({
                "toFocus": u,
                "onEnter": function () {
                  u["trigger"](
                    evtPress["split"](" ")[0x0],
                  )["trigger"](
                    evtPressEnd["split"](" ")[0x0],
                  );
                },
              });
            }),
          g["DBnVo"] == c &&
            $lineOpened["find"](".box-action .bt")[
              "each"
            ](function (r) {
              focusList["push"]({
                "toFocus": $(this)["find"](
                  ".bck",
                ),
                "toClick": $(this),
              });
            }));
        continue;
    }
    break;
  }
}
function isVisible(c) {
  var d = { "uLECf": "visibility" };
  if (notnull(c)) {
    var f = notnull(c["toClick"])
      ? c["toClick"]
      : c["toFocus"];
    return (
      "hidden" !=
        f["css"](d["uLECf"]) &&
      "none" != f["css"]("display")
    );
  }
  return !0x1;
}
function initParam() {
  var c = {
    "rQMuE": function (d, e) {
      return d(e);
    },
  };
  (isHdefMode() &&
    (c["rQMuE"]($, "body")[
      "addClass"
    ]("hdefmode"),
    $("#pop-setting #param-hdef .bt-mini")["addClass"](
      "active",
    )),
    isDarkMode() &&
      ($("body")["addClass"](
        "darkmode",
      ),
      $("#pop-setting #param-dark .bt-mini")["addClass"](
        "active",
      )),
    isSafeMode() &&
      ($("body")["addClass"](
        "safemode",
      ),
      $(
        "#pop-setting #param-safe .bt-mini",
      )["addClass"]("active")),
    $(
      "#pop-setting #param-hdef .bt-mini",
    )
      ["on"](evtClick, clickbtParamHdef)
      ["parent"]()
      ["find"](".ic-info")
      ["on"](evtClick, clickbtParamHdefInfo),
    $("#pop-setting #param-dark .bt-mini")["on"](evtClick, clickbtParamDark),
    $("#pop-setting #param-safe .bt-mini")
      ["on"](evtClick, clickbtParamSafe)
      ["parent"]()
      ["find"](".ic-info")
      ["on"](evtClick, clickbtParamSafeInfo),
    $("#pop-setting #param-reset .bt-mini")
      ["on"](evtClick, clickbtParamReset)
      ["parent"]()
      ["find"](".ic-info")
      ["on"](evtClick, clickbtParamResetInfo),
    $(
      "#pop-setting #param-recover .bt-mini",
    )
      ["on"](evtClick, clickbtParamRecover)
      ["parent"]()
      ["find"](".ic-info")
      ["on"](evtClick, clickbtParamRecoverInfo));
}
function isHdefMode() {
  var c = { "RpVrc": "param-hdef" };
  return !(
    null == storage["getItem"](c["RpVrc"])
  );
}
function isDarkMode() {
  return !(
    null ==
    storage["getItem"](
      "param-dark",
    )
  );
}
function isSafeMode() {
  return !(
    null == storage["getItem"]("param-safe")
  );
}
function clickbtParamHdef(c) {
  var d = {
    "fIlVp": "#pop-setting #param-hdef .bt-mini",
    "hLrHB": function (f, g) {
      return f(g);
    },
    "aPMgW": "black",
  };
  (c["preventDefault"](),
    isHdefMode()
      ? (storage["removeItem"](
          "param-hdef",
        ),
        $(d["fIlVp"])["removeClass"](
          "active",
        ))
      : (storage["setItem"](
          "param-hdef",
        ),
        $(
          "#pop-setting #param-hdef .bt-mini",
        )["addClass"]("active")),
    d["hLrHB"]($, "#fade-all")[
      "addClass"
    ](d["aPMgW"]),
    addTransition(
      $("#fade-all"),
      "fadeIn",
      "opacity",
      function () {
        location["reload"]();
      },
    ));
}
function clickbtParamHdefInfo(c) {
  var d = {
    "hxjdN":
      "bt.enterModeHD",
  };
  c["preventDefault"]();
  var f = isHdefMode()
    ? STR("bt.exitModeHD")
    : STR(d["hxjdN"]);
  boxDialog["open"](
    f,
    "",
    [STR("bt.gotit")],
    [],
  );
}
function clickbtParamDark(c) {
  (c["preventDefault"](),
    isDarkMode()
      ? (storage["removeItem"]("param-dark"),
        $body["removeClass"](
          "darkmode",
        ),
        $(
          "#pop-setting #param-dark .bt-mini",
        )["removeClass"]("active"))
      : (storage["setItem"](
          "param-dark",
        ),
        $body["addClass"]("darkmode"),
        $("#pop-setting #param-dark .bt-mini")["addClass"](
          "active",
        )));
}
var paramsafecode = "";
function clickbtParamSafe(c) {
  var d = {
    "DcGXZ": function (f) {
      return f();
    },
  };
  (c["preventDefault"](),
    deleteFocus(),
    d["DcGXZ"](popupCode));
}
function turnOnSafeMode(c) {
  (storage["setItem"]("param-safe", c),
    $body["addClass"]("safemode"),
    $("#pop-setting #param-safe .bt-mini")["addClass"](
      "active",
    ));
}
function turnOffSafeMode() {
  (storage["removeItem"]("param-safe"),
    $body["removeClass"]("safemode"),
    $("#pop-setting #param-safe .bt-mini")["removeClass"](
      "active",
    ));
}
function popupCode() {
  var c = { "LAFRr": "pop-safe-code" };
  boxPopup["open"]({
    "name": "safe-code",
    "icntype": "action",
    "content": function () {
      return (
        "<div class='title'>" +
        (isSafeMode()
          ? STR("txt.codeEnter")
          : STR("txt.codeChoose")) +
        "</div>\n\t\t\t\t<div class='text'>_ _ _ _</div>\n\t\t\t\t<div class='content'>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>1</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>2</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>3</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>4</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>5</div><div class='hitzone'></div></div><br>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>6</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>7</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>8</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>9</div><div class='hitzone'></div></div>\n\t\t\t\t\t<div class='bt-mini bt-number soft'><div class='txt'>0</div><div class='hitzone'></div></div><br>\n\t\t\t\t\t<br>\n\t\t\t\t\t<div class='bt-mini light' id='bt-valid-code'><div class='txt'>" +
        STR("bt.ok") +
        "</div><div class='hitzone'></div></div>\n\t\t\t\t</div>"
      );
    },
    "onBoxOpenEnd": function () {
      var d = {
        "wVMgV": function (e, f) {
          return e == f;
        },
      };
      (createFocus(c["LAFRr"]),
        isSafeMode(),
        (paramsafecode = ""),
        boxPopup["$icon"]["on"](
          evtClick,
          boxPopup["close"],
        ),
        boxPopup["$popup"]
          ["find"](
            ".bt-number",
          )
          ["on"](evtClick, function (f) {
            f["preventDefault"]();
            var g = boxPopup["$popup"][
                "find"
              ](".text"),
              h = g["text"](),
              j = h["indexOf"]("_");
            (j > -0x1 &&
              g["text"](
                h["replaceAt"](j, $(this)["text"]()),
              ),
              isSafeMode() &&
                (("15092009" !=
                  (paramsafecode += $(this)["text"]()) &&
                  g["text"]()["replace"](
                    / /g,
                    "",
                  ) !=
                    storage["getItem"](
                      "param-safe",
                    )) ||
                  (turnOffSafeMode(), boxPopup["close"]())),
              $(this)["hasClass"]("ontouch") &&
                $(this)
                  ["removeClass"]("ontouch")
                  ["get"](0x0)["offsetHeight"],
              $(this)
                ["addClass"]("ontouch")
                ["one"](animationEnd, function (k) {
                  $(k["target"])[
                    "removeClass"
                  ]("ontouch");
                }));
          }),
        boxPopup["$popup"]
          ["find"]("#bt-valid-code")
          ["on"](evtClick, function (f) {
            var g = boxPopup["$popup"]
              ["find"](".text")
              ["text"]()
              ["replace"](/ /g, "");
            d["wVMgV"](-0x1, g["indexOf"]("_"))
              ? isSafeMode()
                ? g ==
                  storage["getItem"]("param-safe")
                  ? (turnOffSafeMode(), boxPopup["close"]())
                  : boxPopup["$popup"]
                      ["find"](".text")
                      ["addClass"]("shake")
                      ["one"](animationEnd, function (h) {
                        ((paramsafecode = ""),
                          $(h["target"])
                            ["text"]("_ _ _ _")
                            ["removeClass"]("shake"));
                      })
                : (turnOnSafeMode(g["replace"](/ /g, "")),
                  boxPopup["close"]())
              : boxPopup["$popup"]
                  ["find"](".text")
                  ["addClass"]("shake")
                  ["one"](animationEnd, function (h) {
                    $(h["target"])["removeClass"](
                      "shake",
                    );
                  });
          }));
    },
    "onBoxCloseStart":
      function () {
        (removeInArray("pop-safe-code", focusHistory),
          deleteFocus(),
          boxPopup["$icon"]["off"](),
          boxPopup["$popup"]
            ["find"](".bt-mini")
            ["off"]());
      },
    "onCloseComplete":
      function () {
        createFocus(
          focusHistory[focusHistory["length"] - 0x1],
        );
      },
  });
}
function clickbtParamSafeInfo(c) {
  var d = {
    "LQBKN": function (f, g) {
      return f(g);
    },
    "JYjqV": "pop.paramSafeInfoText",
  };
  (c["preventDefault"](),
    boxDialog["open"](
      d["LQBKN"](STR, d["JYjqV"]),
      "",
      [STR("bt.gotit")],
      [],
    ));
}
function clickbtParamReset(c) {
  var d = {
    "IKYOR": "popup-bonus-unlock",
    "RZPEh": function (g, h) {
      return g + h;
    },
    "uHMlv": function (g, h) {
      return g + h;
    },
  };
  (c["preventDefault"](),
    storage["removeItem"](
      "popup-bonus-next",
    ),
    storage["removeItem"](d["IKYOR"]));
  for (var f = 0x1; f <= appTotalVersion; f++)
    (storage["removeItem"](
      d["RZPEh"]("v", f) + "-popup-bonus-next",
    ),
      storage["removeItem"](
        "v" + f + "-popup-bonus-unlock",
      ),
      storage["removeItem"](
        d["uHMlv"]("v", f) +
          "-bonus-complete",
      ));
  addTransition(
    $("#fade-all"),
    "fadeIn",
    "opacity",
    function () {
      window["location"]["href"] =
        "undefined" != typeof appNumberVersion
          ? "?v=" + appNumberVersion
          : "";
    },
  );
}
function clickbtParamResetInfo(c) {
  (c["preventDefault"](),
    boxDialog["open"](
      STR("pop.paramResetInfoText"),
      "",
      [STR("bt.gotit")],
      [],
    ));
}
function unlockAllBonus() {
  var c = {
    "rfytW": function (f, g) {
      return f + g;
    },
  };
  for (var d = 0x1; d <= appTotalVersion; d++)
    (storage["setItem"](
      "v" +
        d +
        "-popup-bonus-next",
      "ok",
    ),
      storage["setItem"](
        "v" + d + "-popup-bonus-unlock",
        "ok",
      ),
      storage["setItem"](
        "v" + d + "-bonus-complete",
        "2",
      ));
  addTransition(
    $("#fade-all"),
    "fadeIn",
    "opacity",
    function () {
      window["location"]["href"] =
        "undefined" != typeof appNumberVersion
          ? c["rfytW"]("?v=", appNumberVersion)
          : "";
    },
  );
}
function clickbtParamRecover(c) {
  var d = {
    "qoPIl": function (f, g) {
      return f(g);
    },
  };
  (c["preventDefault"](),
    hasNetwork
      ? storage["restoreAllMix"](!0x0, function (f) {
          ("ok" == f["msg"]
            ? boxDialog["open"](
                STR("pop.paramRecoverOkText")["replace"](
                  "%{nb_mix}",
                  f["nb"],
                ),
                "",
                [STR("bt.ok")],
                [],
              )
            : boxDialog["open"](
                STR("pop.noCoServerText"),
                STR("pop.noCoServerTitle"),
                [STR("bt.ok")],
                [],
              ),
            $(c["currentTarget"])["addClass"](
              "disable",
            ));
        })
      : boxDialog["open"](
          STR("pop.noNetworkText"),
          d["qoPIl"](STR, "pop.noNetworkTitle"),
          [STR("bt.ok")],
          [],
        ));
}
function clickbtParamRecoverInfo(c) {
  (c["preventDefault"](),
    boxDialog["open"](
      STR(
        "pop.paramRecoverInfoText",
      ),
      "",
      [STR("bt.gotit")],
      [],
    ));
}
var gaShouldTrack = !0x1,
  gaAlreadySet = !0x1;
function initAnalytics() {
  var c = {
    "Ftmfq": "UA-155281781-1",
    "Fdrfr": function (f, g, h) {
      return f(g, h);
    },
  };
  if (!appBrowser && !appBrowserDemo && ((gaShouldTrack = !0x0), hasNetwork)) {
    (ga("create", c["Ftmfq"], {
      "storage": "none",
      "clientId": machine["uuid"],
    }),
      ga(function (f) {}));
    var d = "incredibox-" + machine["osTiny"];
    ((d = appCN && isAndroid ? d + "-cn" : d),
      (d = appSQ ? d + "-sq" : d),
      ga("set", {
        "checkProtocolTask":
          function () {},
        "appName": d,
        "page": getPageNameGA(),
      }),
      c["Fdrfr"](
        ga,
        "send",
        "pageview",
      ),
      (gaAlreadySet = !0x0));
  }
}
function saveGA(c, d, f) {
  !appBrowser &&
    hasNetwork &&
    trustAppMobile &&
    (gaAlreadySet
      ? ((f = f || ""),
        ga("send", "event", {
          "eventCategory": c,
          "eventAction": d,
          "eventLabel": f,
        }))
      : initAnalytics());
}
function listenWindowError() {
  var c = { "LfJUw": " Line: " };
  window["onerror"] = function (d, f, g) {
    var h =
      "Error: " +
      d +
      " Script: " +
      f +
      c["LfJUw"] +
      g;
    !appBrowser &&
      hasNetwork &&
      gaAlreadySet &&
      ga("send", "exception", {
        "exDescription": h,
        "exFatal": !0x1,
      });
  };
}
var contextAudio,
  transitionEnd,
  animationEnd,
  $body,
  boxDialog,
  boxMenu,
  boxPopup,
  boxInfo,
  boxParam,
  $nada,
  $homeBtAlbum,
  $homeBtInfo,
  $homeBtParam,
  $homeBtSwitch,
  $homeBtPlay,
  $homeBtList,
  $btClock,
  $btTool,
  $lockPause,
  $btSave,
  $btLike,
  $lineOpened,
  pageApp = !0x1,
  onGame = !0x1,
  loopOn = !0x1,
  pause = !0x1,
  appLoaded = !0x1,
  isMixReplay = !0x1,
  hasNetwork = !0x1,
  storage = new LocalStorage(),
  cloud = new CloudSync(),
  localMixObject = new LocalMixObject();
function onDeviceReady() {
  var c = {
    "iOhKW": "online",
    "GJHwe": function (f, g) {
      return f(g);
    },
  };
  (appBrowser &&
    (($nada = $("#nada")),
    ($homeBtAlbum = $nada),
    ($homeBtInfo = $nada),
    ($homeBtParam = $nada),
    ($homeBtSwitch = $nada),
    ($homeBtPlay = $nada),
    ($homeBtList = $nada),
    ($btClock = $nada),
    ($btTool = $nada),
    ($lockPause = $nada),
    ($btSave = $nada),
    ($btLike = $nada),
    ($lineOpened = $nada)),
    appDesktop
      ? (document["body"]["classList"][
          "remove"
        ]("black"),
        document["body"]["classList"][
          "add"
        ]("white"))
      : document["getElementById"]("fade-all")[
          "classList"
        ]["add"]("white"),
    initGlobal(),
    checkSystem(),
    resizeApp(),
    initAnalytics(),
    initParam(),
    appBrowser || isIOS || storage["init"]());
  var d = trustAppMobile ? document : window;
  (d["addEventListener"](c["iOhKW"], networkOn, !0x1),
    d["addEventListener"]("offline", networkOff, !0x1),
    (transitionEnd = transitionEndEventName()),
    (animationEnd = animationEndEventName()),
    c["GJHwe"]($, document)["ready"](
      function () {
        isIframe && appBrowser
          ? callParentWindow("appIsReady")
          : setTimeout(documentReady, 0x3e8);
      },
    ));
}
function documentReady() {
  var c = {
    "lgyFa": function (d) {
      return d();
    },
    "dXnDe": function (d) {
      return d();
    },
  };
  (c["dXnDe"](initRulesCSS),
    ($body = $("body")),
    initFocusEvent(),
    (boxDialog = new BoxDialog("#pop-dialog")),
    (boxPopup = new Popup(".box-popup#pop-popup")),
    createBtLanguage(),
    initPopupIndexApp(),
    appDesktop &&
      (boxMenu = new Popup(
        ".box-popup#pop-menu-exit",
      )),
    "ok" == checkSupported()
      ? loadLanguage(function () {
          (c["lgyFa"](changeDomTxt),
            removeFadeAll(),
            showPopupPP(afterPP));
        })
      : (removeFadeAll(),
        boxDialog["open"](
          checkSupported(),
          "ERROR",
          [],
          [],
          !0x0,
        )));
}
function afterPP() {
  checkRatingModul(function () {
    setTimeout(launchAnimation, 0x7d0);
  });
}
function removeFadeAll() {
  var c = {
    "YpMhV": "home",
    "gSRMb": "index-select",
  };
  removeTransition(
    $("#fade-all"),
    "fadeIn",
    "opacity",
    function () {
      if ("eAVjW" === "BaxRz") {
        createFocus(
          pageApp ? c["YpMhV"] : c["gSRMb"],
        );
      } else {
        appMobile &&
          $("#fade-all")[
            "removeClass"
          ]("white");
      }
    },
  );
}
function launchAnimation() {
  var c = {
    "RwNOm": "#page-splash #sp-text",
    "uwCGf": "tweenUp",
    "DSDiJ":
      "#page-splash #sp-title",
    "JaCKd": function (d, e, f) {
      return d(e, f);
    },
  };
  (checkForMaj(openDialogForceMaj),
    $(
      "#page-splash #sp-text",
    )["html"](
      STR(
        "txt.useHeadphones",
      ),
    ),
    $(c["DSDiJ"])["addClass"](
      "titleTweenUp",
    ),
    $("#page-splash #sp-baseline")["addClass"](
      "tweenUpHide",
    ),
    $(
      "#page-splash #sp-headphone",
    )["addClass"]("tweenUp"),
    $("#page-splash #sp-text")["addClass"](
      "tweenUp",
    ),
    c["JaCKd"](
      setTimeout,
      function () {
        ($("#page-splash #sp-title")["addClass"](
          "titleTweenUpHide",
        ),
          $("#page-splash #sp-headphone")["addClass"](
            "headphoneTweenUpHide",
          ),
          $("#page-splash #sp-text")
            ["addClass"](
              "tweenUpHide",
            )
            ["one"](animationEnd, function () {
              var d = {
                "gEuUO": "flashme",
                "rCPeP": function (e, f) {
                  return e + f;
                },
                "ERssj": "show",
              };
              ($("#home-bt-info")
                ["on"](evtClick, function (f) {
                  (f[
                    "preventDefault"
                  ](),
                    preventAction(popupInfo));
                })
                ["addClass"]("animate"),
                $("#home-bt-param")
                  ["on"](evtClick, function (f) {
                    if (
                      "TDZPS" !== "TDZPS"
                    ) {
                      var h = {
                        "BkGtk": function (j, k) {
                          return j(k);
                        },
                      };
                      var i = !!notnull(f) && f;
                      (r["css"]({
                        "background-position":
                          String(f) + "px 0px",
                      }),
                        u["removeClass"]("griser"),
                        !i || modeRandom || modeReplay
                          ? s["replacerFini"]()
                          : u["addClass"](
                              d["gEuUO"],
                            )["one"](
                              animationEnd,
                              function (j) {
                                (h["BkGtk"](
                                  $,
                                  j["target"],
                                )["removeClass"](
                                  "flashme",
                                ),
                                  s["replacerFini"]());
                              },
                            ));
                    } else {
                      (f["preventDefault"](),
                        preventAction(popupParam));
                    }
                  })
                  ["addClass"]("animate"),
                createFocus("index-select"),
                $("#page-splash")["addClass"](
                  "enabled",
                ),
                $(
                  "#page-splash #sp-text",
                )["html"](
                  STR(
                    "txt.selectVersion",
                  ),
                ),
                $(c["RwNOm"])
                  ["removeClass"]()
                  ["addClass"]("tweenUpSelect"),
                $("#page-splash #sp-select .icon")["addClass"](
                  c["uwCGf"],
                ),
                $("#page-splash #sp-select .icon")["on"](
                  evtClick,
                  function (f) {
                    deleteFocus();
                    var g = $(this)
                        ["attr"]("id")
                        ["split"]("icon")
                        ["join"](""),
                      h = d["rCPeP"](
                        "app." +
                          pageExt +
                          "?v=",
                        g,
                      );
                    ((h += withAdBreak ? "&a=1" : ""),
                      (h +=
                        null != getParameterByName("lang")
                          ? "&lang=" +
                            getParameterByName("lang")
                          : ""),
                      appBrowser && parseInt(g) > 0x4
                        ? dialogGetApp()
                        : ($("#lock-all")[
                            "addClass"
                          ](d["ERssj"]),
                          $(this)
                            ["addClass"](
                              "open clicked",
                            )
                            ["one"](
                              animationEnd,
                              function () {
                                addTransition(
                                  $("#fade-all"),
                                  "fadeIn",
                                  "opacity",
                                  function () {
                                    if (
                                      "dGqmI" ===
                                      "rzegN"
                                    ) {
                                      var j = notnull(
                                        (g = ~g["type"][
                                          "indexOf"
                                        ]("touch")
                                          ? g["originalEvent"]
                                          : g)["targetTouches"],
                                      )
                                        ? g["targetTouches"][0x0]
                                        : g;
                                      Math["round"](
                                        j["pageY"],
                                      ) >
                                        0x64 * stageScale &&
                                        h["close"]();
                                    } else {
                                      isIframe && appBrowser && !withAdBreak
                                        ? window["top"][
                                            "appEvent"
                                          ]("switchVerison", {
                                            "id": g,
                                          })
                                        : gotoAppUrl(h);
                                    }
                                  },
                                );
                              },
                            )));
                  },
                ));
            }));
      },
      0xc80,
    ));
}
function checkRatingModul(c) {
  var d = {
    "OowbT": "rate_app",
    "SzJPR": "true:",
  };
  var f,
    g = 0x0,
    h = "ratemsg",
    j = !0x1;
  if (
    (!appMobile && !appDesktop) ||
    !hasNetwork ||
    isSafeMode() ||
    appSQ ||
    "steam" == store
  )
    c();
  else {
    if (
      (isnull(storage["getItem"](h)) &&
        storage["setItem"](h, "true:0"),
      !isnull((f = storage["getItem"](h))))
    ) {
      var k = String(f)["split"](":"),
        l = Boolean("true" == k[0x0]);
      ((g = Number(k[0x1])),
        l &&
          (++g >= 0x5
            ? ((j = !0x0),
              boxDialog["open"](
                STR("pop.rateText"),
                STR("pop.rateTitle"),
                [
                  STR("bt.nope"),
                  STR("bt.later"),
                  STR("bt.sure"),
                ],
                [
                  function () {
                    m(0x1);
                  },
                  function () {
                    m(0x2);
                  },
                  function () {
                    m(0x3);
                  },
                ],
              ),
              saveGA("popup", "rate_app"))
            : storage["setItem"](
                h,
                d["SzJPR"] + String(g),
              )));
    }
    j || c();
  }
  function m(p) {
    if (0x1 == p)
      (storage["setItem"](h, "false:0"),
        saveGA(
          "popup",
          "rate_app",
          "no",
        ));
    else if (0x2 == p)
      (storage["removeItem"](h),
        saveGA(
          "popup",
          "rate_app",
          "later",
        ));
    else {
      (storage["removeItem"](h),
        saveGA(
          "popup",
          d["OowbT"],
          "ok",
        ),
        openURL(
          isIOS || (appDesktop && isOSX)
            ? build["getInfo"]()["urlRate"]
            : build["getInfo"]()["url"],
        ));
    }
    c();
  }
}
function reinitRatingModul() {
  storage["setItem"](
    "ratemsg",
    "true:0",
  );
}
function forcePlaySound() {}
function showPopupPP(c) {
  c();
}
function popupMenuExit() {
  var c = {
    "BUhsK": function (d) {
      return d();
    },
    "uXGyQ": "bt.fullscreenOff",
    "UEbil": "bt.tuto",
    "iWjSK": "zRDoj",
    "lEOoj": "#bt-exit-app",
    "qIMVS": "action",
  };
  boxMenu["open"]({
    "name": "menu-exit",
    "icntype": c["qIMVS"],
    "content": function () {
      var d = c["BUhsK"](isFullScreen)
          ? STR(c["uXGyQ"])
          : STR("bt.fullscreenOn"),
        f = "\n\t\t\t\t<div class='title'>Menu</div>\n\t\t\t\t<div class='content'>";
      return (
        _electron["getCurrentWindow"]()[
          "isFullScreenable"
        ]() &&
          (f +=
            "<div class=\"bt-mini light\" id=\"bt-exit-fullscreen\"><div class=\"txt\">" +
            d +
            "</div><div class=\"hitzone\"></div></div>"),
        (f +=
          "\n\t\t\t\t\t<div class=\"bt-mini light\" id=\"bt-minimize\"><div class=\"txt\">" +
          STR("bt.minimizeWindow") +
          "</div><div class=\"hitzone\"></div></div>\n\t\t\t\t\t<div class=\"bt-mini light\" id=\"bt-open-settings\"><div class=\"txt\">" +
          STR("bt.param") +
          "</div><div class=\"hitzone\"></div></div>\n\t\t\t\t\t<div class=\"bt-mini light\" id=\"bt-open-help\"><div class=\"txt\">" +
          STR(c["UEbil"]) +
          "</div><div class=\"hitzone\"></div></div>\n\t\t\t\t\t<div class=\"bt-mini light\" id=\"bt-exit-app\"><div class=\"txt\">" +
          STR("bt.quitApp") +
          "</div><div class=\"hitzone\"></div></div>\n\t\t\t\t</div>")
      );
    },
    "onBoxOpenStart": function () {
      if (c["iWjSK"] !== "zRDoj") {
        TweenMax["to"](boxPopup["$popup"], 0.5, {
          "scrollTo": { "y": 0x0 },
          "ease": Quint["easeInOut"],
          "onComplete": function () {
            boxPopup["$popup"]["removeClass"](
              "keyboardOpen",
            );
          },
        });
      } else {
        createFocus(
          "popup-menu-exit",
        );
      }
    },
    "onBoxOpenEnd": function () {
      (boxMenu["$popup"]
        ["find"](
          "#bt-exit-fullscreen",
        )
        ["on"](evtClick, switchFullscreen),
        boxMenu["$popup"]
          ["find"]("#bt-minimize")
          ["on"](evtClick, minimizeWindow),
        boxMenu["$popup"]
          ["find"](c["lEOoj"])
          ["on"](evtClick, exitApp),
        boxMenu["$popup"]
          ["find"]("#bt-open-help")
          ["on"](evtClick, openHelp),
        boxMenu["$popup"]
          ["find"](
            "#bt-open-settings",
          )
          ["on"](evtClick, openSettings),
        boxMenu["$icon"]["on"](
          evtClick,
          boxMenu["close"],
        ));
    },
    "onBoxCloseStart":
      function () {
        (boxMenu["$icon"]["off"](),
          boxMenu["$popup"]
            ["find"](".bt-mini")
            ["off"]());
      },
    "onCloseComplete":
      function () {
        (removeInArray("popup-menu-exit", focusHistory),
          createFocus(
            focusHistory[focusHistory["length"] - 0x1],
          ));
      },
  });
}
function isFullScreen() {
  return _electron["getCurrentWindow"]()["isFullScreen"]();
}
function switchFullscreen(c) {
  var d = {
    "zPRuR": function (g) {
      return g();
    },
    "bSsRJ": function (g, h) {
      return g(h);
    },
  };
  notnull(c) && c["preventDefault"]();
  var f = $(c["currentTarget"])[
    "find"
  ](".txt");
  d["zPRuR"](isFullScreen)
    ? (f["text"](STR("bt.fullscreenOn")),
      _electron["getCurrentWindow"]()["setFullScreen"](!0x1))
    : (f["text"](
        d["bSsRJ"](STR, "bt.fullscreenOff"),
      ),
      _electron["getCurrentWindow"]()["setFullScreen"](!0x0));
}
function minimizeWindow(c) {
  var d = {
    "DwPJZ": function (f) {
      return f();
    },
  };
  (notnull(c) && c["preventDefault"](),
    isFullScreen()
      ? (_electron["getCurrentWindow"]()["once"](
          "leave-full-screen",
          function () {
            d["DwPJZ"](minimizeWindow);
          },
        ),
        _electron["getCurrentWindow"]()["setFullScreen"](!0x1))
      : _electron["getCurrentWindow"]()["minimize"](),
    boxMenu["close"]());
}
function goHomeScreen(c) {
  var d = { "mRMxr": "#fade-all" };
  (notnull(c) && c["preventDefault"](),
    $(d["mRMxr"])["addClass"](
      "black",
    ),
    addTransition(
      $("#fade-all"),
      "fadeIn",
      "opacity",
      function () {
        window["location"]["href"] = b(
          "0x1db",
        );
      },
    ));
}
function exitApp(c) {
  (notnull(c) && c["preventDefault"](),
    _electron["getCurrentWindow"]()["close"]());
}
function openSettings() {
  (boxMenu["close"](),
    boxInfo["isOpen"]() &&
      boxInfo["close"](),
    popupParam());
}
function openHelp() {
  (boxMenu["close"](),
    boxParam["isOpen"]() &&
      boxParam["close"](),
    popupInfo());
}
document["addEventListener"](
  trustAppMobile ? "deviceready" : "DOMContentLoaded",
  onDeviceReady,
  !0x1,
);
