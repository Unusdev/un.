/** Crunchwrap supreme **/
var app=new function(){
    this.name="Mod",
    this.version="Incredibox V1",
    this.date="2026",
    this.folder="asset-v1/",
    this.looptime=6833,
    this.bpm=140,
    this.totalframe=328,
    this.nbpolo=7,
    this.pictoRowMax=1,
    this.homeVersionText=[
        { text: "MODDING     ", color: "FF7B00", bold: !0, italic: !1, font: "Sf Mono" },
        { text: "   Build ", color: "FFBA6B", bold: !1, italic: !0, font: "" },
        { text: "     template", color: "FFFFFF", bold: !1, italic: !1, font: "Sf Mono" }
    ],
    this.pictoRows=[1],
    this.nbloopbonus=3,
    this.bonusloopA=!0,
    this.bonusendloopA=!0,
    this.recmaxloop=68,
    this.recminloop=4,
    this.recmintime=Math.round(this.looptime/1e3)*this.recminloop,
    this.spritepolo="polo-sprite.png",
    this.spritepicto="game-picto.png",
    this.colBck="#808080",
    this.col0="#A0A0A0",
    this.col1="#707070",
    this.col2="#808080",
    this.col3="#606060",
    this.col4="#303030",
    this.animearray=[
        {
            name:"1_polo_temp",
            color:"FFFFFF",
            uniqsnd:!0
        }
        
        
    ],
    this.bonusarray = [],
    this.unlockerarray=[];

    for(var n=0,o=this.animearray.length;n<o;n++){
        var a=this.animearray[n].name;
        this.animearray[n].soundA=a+"_a",
        this.animearray[n].soundB=this.animearray[n].uniqsnd?a+"_a":a+"_b",
        this.animearray[n].anime=a+"-sprite.png",
        this.animearray[n].animeData=a+".json"
    }
};