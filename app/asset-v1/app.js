var app = new function () {
    this.name = "Gyora";
    this.version = "Maafo V1";
    this.date = "2024";
    this.folder = "asset-v1/";
    this.looptime = 6857;
    this.bpm = 140;
    this.totalframe = 328;
    this.nbpolo = 7;
    this.nbloopbonus = 3;
    this.bonusloopA = !0;
    this.bonusendloopA = !0;
    this.recmaxloop = 68;
    this.recminloop = 4;
    this.recmintime = Math.round(this.looptime / 1e3) * this.recminloop;
    this.spritepolo = "polo-sprite.png";
    this.spritepolotshirt = "polo-sprite-tshirt.png";
    this.spritepicto = "game-picto.png";
    this.colBck = "#E1AFD2";
    this.col0 = "#E1AFD2";
    this.col1 = "#ff94df";
    this.col2 = "#E1AFD2";
    this.col3 = "#be74a8";
    this.col4 = "#2A1326";

    this.animearray = [
        {
            name: "01_holo-da-plug",
            color: "E1AFD2",
            uniqsnd: !0
        },
        {
            name: "02_tatty-jr",
            color: "E1AFD2",
            uniqsnd: !0
        },
        {
            name: "03_numba1ne",
            color: "E1AFD2",
            uniqsnd: !0
        },
        {
            name: "04_yello-slim",
            color: "E1AFD2",
            uniqsnd: !0
        },
        {
            name: "05_big-chunkz",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "06_anotha-dew",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "07_tj-weirdo",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "08_dawg-leo",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "8_polo",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "09_dj-flex",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "9_polo",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "10_10ft-edgy",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "10_polo",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "11_flakey-flake",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "12_lil-g6",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "13_locky-bag",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "14_young-pebble",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "15_skeetlezz",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "16_chief-wayne",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "17_mooky-killz",
            color: "FFFFFF",
            uniqsnd: !0
        }
    ];

    this.bonusarray = [];

    for (var n = 0, o = this.animearray.length; n < o; n++) {
        var a = this.animearray[n].name;

        this.animearray[n].soundA = a + "_a";
        this.animearray[n].soundB = this.animearray[n].uniqsnd
            ? a + "_a"
            : a + "_b";
        this.animearray[n].anime = a + "-sprite.png";
        this.animearray[n].animeData = a + ".json";
    }
};
