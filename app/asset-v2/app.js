/** Crunchwrap supreme **/
var app=new function(){
    this.name="Mod",
    this.version="Incredibox V1",
    this.date="2026",
    this.pictoRowMax=5,
    this.folder="asset-v2/",
    this.looptime=6857,
    this.bpm=140,
    this.totalframe=328,
    this.nbpolo=7,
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
        },
        {
            name: "2_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "3_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "4_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "5_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "6_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "7_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "8_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "9_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        },
        {
            name: "10_polo_temp",
            color: "FFFFFF",
            uniqsnd: !0
        }
    ],
    this.bonusarray=[],
    this.unlockerarray=[];

    for(var n=0,o=this.animearray.length;n<o;n++){
        var a=this.animearray[n].name;
        this.animearray[n].soundA=a+"_a",
        this.animearray[n].soundB=this.animearray[n].uniqsnd?a+"_a":a+"_b",
        this.animearray[n].anime=a+"-sprite.png",
        this.animearray[n].animeData=a+".json"
    }
};