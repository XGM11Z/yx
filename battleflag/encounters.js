/* Each pack arrives on one road in read order. Only followers with a squad number obey a banner. */
(function(host){
'use strict';
const left=0,mid=1,right=2;
const fullRoster=['guard','bomb','bow','spear'];
function pack(time,lane,kinds,gap=.8,{squad=0,leadY=28}={}){
 return kinds.split(' ').map((kind,i)=>[time+i*gap,kind,lane,squad,i?28:leadY])
}
function wave(title,order,...groups){
 const waves=groups.flat().sort((a,b)=>a[0]-b[0]);
 return {title,order,lanes:[...new Set(waves.map(entry=>entry[2]))],waves}
}
function pass(title,terrain,lanes,roster,reward,brief,...rounds){
 const enemies=[...new Set(rounds.flatMap(r=>r.waves.map(entry=>entry[1])))];
 return {title,terrain,lanes,roster,reward,brief,rounds,enemies}
}
const STAGES=[
 pass('林道哨营',1,[mid],['guard'],1,'守营的只有橡盾卫。先试一面盾能挡住几人，再让后队接住绕阵的敌人。首胜可挑选援军。',
  wave('营门初哨','山匪两两结伴。一队盾卫就能守住这波，点路边的军旗派兵。',
   pack(0,mid,'foot foot',2.1,{leadY:83}),pack(5,mid,'foot foot',2.2),pack(11.5,mid,'foot foot',2)),
  wave('兽迹初现','三名山匪结队。一面盾能拦两名，后排可以接住第三名。',
   pack(0,mid,'foot foot foot',1.25,{leadY:79}),pack(7,mid,'wolf foot',1.7),pack(13,mid,'foot foot foot',1.4)),
  wave('驮兽探路','一头驮兽就能占满前排的拦截位。留意从它身后钻出来的山匪。',
   pack(0,mid,'beast',1,{leadY:82}),pack(5,mid,'foot foot',1.6),pack(13,mid,'wolf foot',1.2),pack(20,mid,'foot foot',1.2)),
  wave('守住营门','驮兽在前、快兽在后。给盾沿包铁，两队盾卫轮流接敌。',
   pack(0,mid,'beast',1,{leadY:75}),pack(5,mid,'foot foot',1.2),pack(14,mid,'wolf foot foot',1.1),pack(21,mid,'foot foot foot',1),pack(29,mid,'wolf foot',1.3))),
 pass('兽迹溪渡',2,[mid,right],['guard','bomb','spear'],1,'溪滩分成两路。盾卫能留下头两个敌人，后面的密队留给新来的援军。',
  wave('踏水探营','中路山匪排成一列。右滩暂时没人。',
   pack(0,mid,'foot foot foot',.7,{leadY:75}),pack(4,mid,'foot foot',1.15),pack(7.5,mid,'foot wolf foot',.7)),
  wave('溪滩见盾','铁盾兵走右滩，身后跟着疾行兽，中路随后来敌。',
   pack(0,right,'buckler'),pack(2.7,right,'wolf foot foot',.9,{leadY:68}),pack(5.6,right,'wolf foot',.9),pack(3,mid,'foot foot foot',.65),pack(7,right,'foot wolf'),pack(10,mid,'foot foot',.6)),
  wave('滩头纵队','中路驮兽带着纵队涉水，后方有疾行兽。右滩随后出现两拨散兵。',
   pack(0,mid,'foot foot foot',.45,{leadY:70}),pack(1,mid,'beast'),pack(2.5,mid,'wolf'),pack(4,right,'foot foot',1),pack(8,mid,'foot foot foot',.52),pack(13,right,'foot foot',1.25),pack(16,mid,'foot foot')),
  wave('水浅右岸','右滩先来驮兽，疾行兽从队尾超上。中路有两队山匪和一只快兽。',
   pack(0,right,'foot foot foot',.5,{leadY:61}),pack(1,right,'beast'),pack(2.5,right,'wolf wolf',.65),pack(10.4,mid,'wolf'),pack(4,mid,'foot foot foot'),pack(7,right,'foot wolf foot'),pack(12,mid,'foot foot'),pack(15,right,'foot foot wolf',.6),pack(21,right,'foot foot'))),
 pass('石碑岔口',2,[left,mid,right],['guard','bomb','spear'],1,'石碑是个岔路口。中路旗手会在这里下令右转，看清旗队将在哪条路和别的敌人会合。',
  wave('碑下试阵','中路山匪围着一面铁盾。试试新到的援军，枪能穿列，火罐能越盾。',
   pack(0,mid,'foot foot',.7,{leadY:70}),pack(4,mid,'buckler'),pack(3.2,mid,'foot wolf foot',.8),pack(7.5,mid,'foot foot foot',.6)),
  wave('无旗侧翼','右路先来疾行兽，左路随后有散兵。中路这次不来敌。',
   pack(0,right,'wolf foot foot',.9,{leadY:71}),pack(3,left,'foot foot foot',.85),pack(7,right,'wolf foot wolf',1.15),pack(10,left,'foot foot',.72)),
  wave('识路','中路率先出现山匪，右路稍后接应。左路本波安静。',
   pack(0,mid,'foot foot foot',1.25,{leadY:78}),pack(5.5,right,'foot foot foot',1.2),pack(10,mid,'foot wolf foot'),pack(15,right,'foot foot')),
  wave('石碑举旗','旗手若活着抵达石碑，中路带旗小队会右转。左翼少量山匪跟进。',
   pack(0,mid,'flag foot foot foot',.9,{squad:1}),pack(.4,right,'foot foot foot',.95),pack(7.5,left,'foot foot'),pack(9.5,mid,'foot foot foot',.88,{squad:1}),pack(14,right,'foot wolf foot'),pack(18,left,'foot foot'),pack(21,mid,'foot foot',.9,{squad:1})),
  wave('三岔围营','左路驮兽领队。右路两面方盾先后接应中路旗队，火罐可越盾，长枪可学挑盾。',
   pack(0,left,'beast foot',1.15,{leadY:67}),pack(.4,mid,'flag foot foot wolf',.68,{squad:1}),pack(3.6,right,'foot wolf foot',.81),pack(6,left,'foot wolf foot'),pack(8,mid,'foot foot foot wolf',.7,{squad:1}),pack(3,right,'buckler'),pack(9,right,'buckler'),pack(11,right,'wolf foot'),pack(13,left,'foot foot foot'),pack(16,mid,'foot wolf foot',.75,{squad:1}))),
 pass('风崖烽台',3,[left,mid,right],fullRoster,2,'滑翔兽会越过前排。刚入队的烬弓手能在空中迎击，后排也能等它们落地。',
  wave('风口试翼','左路滑翔兽先飞，越过前排才落地。只有左路来敌。',
   pack(0,left,'glider',1,{leadY:79}),pack(3,left,'foot glider',1.3),pack(6.6,left,'glider foot glider',1.1)),
  wave('烽下风转','右翼滑翔兽追着第一队山匪，左翼第二队全在地面。',
   pack(0,right,'foot glider glider',1.1,{leadY:70}),pack(3.5,left,'foot wolf foot'),pack(7,right,'glider glider',1.25),pack(10,left,'foot foot foot',.72)),
  wave('山风入谷','左路的滑翔兽会飞过前排。右路来一队山匪，中路本波安静。',
   pack(0,left,'glider',1,{leadY:78}),pack(2,left,'glider glider',2),pack(5,right,'foot foot foot'),pack(9,left,'glider foot glider',1.4),pack(12,right,'foot wolf foot'),pack(18,left,'glider glider',1.2)),
  wave('背风着陆','右路接连飞来滑翔兽。中路山匪伴着疾行兽，左路只来两拨。',
   pack(0,right,'glider glider glider',1.6),pack(3,mid,'foot foot foot'),pack(6,left,'foot foot'),pack(8,right,'glider foot glider',1.5),pack(12,mid,'foot wolf foot'),pack(16,left,'foot wolf'),pack(20,right,'glider glider glider',1.5))),
 pass('铁盾采场',3,[left,mid,right],fullRoster,2,'方盾护住铁盾兵。火罐能越盾，练过挑盾的长枪可以卸下它。',
  wave('铁靴探坑','中路一名铁盾兵押后，前面几名山匪来得很近。',
   pack(0,mid,'foot foot',.62,{leadY:78}),pack(2.4,mid,'buckler foot'),pack(7,mid,'foot wolf foot',.8)),
  wave('矿车夹道','左路铁盾兵带着山匪，右路只有几名轻兵。',
   pack(0,left,'buckler foot foot',1.1,{leadY:68}),pack(3,right,'foot foot foot',.73),pack(6.5,left,'foot foot wolf'),pack(9.4,right,'foot wolf',1.2)),
  wave('方盾出矿','中路铁盾兵缓缓领队。左翼的山匪等它接近后才涌出。',
   pack(0,mid,'buckler',1,{leadY:83}),pack(2,mid,'foot foot'),pack(6,left,'foot foot foot'),pack(8,mid,'buckler foot foot'),pack(14,left,'foot wolf foot'),pack(16,mid,'buckler foot')),
  wave('换肩护送','右路出铁盾兵，中路跟上一队疾行兽；左路是稀疏的山匪。',
   pack(0,right,'buckler foot foot'),pack(3,left,'foot foot'),pack(5,mid,'foot wolf foot'),pack(8,right,'buckler foot foot'),pack(11,left,'foot wolf'),pack(14,mid,'foot foot wolf'),pack(17,right,'buckler foot foot foot'))),
 pass('红土窑谷',2,[left,mid,right],fullRoster,2,'满载的驮兽堵住窑口。看清哪一路挤得最紧，再决定把火罐留给谁。',
  wave('守住炉门','右路先见驮兽。驮兽身后的两队山匪会在盾前聚集。',
   pack(0,right,'beast',1,{leadY:72}),pack(1.7,right,'foot foot foot foot',.55),pack(7.8,right,'foot wolf foot',.78)),
  wave('窑道换班','中路来两支密队。左翼的疾行兽稀疏但跑得很快。',
   pack(0,mid,'foot foot foot foot',.55,{leadY:77}),pack(2.6,left,'wolf foot',1.3),pack(6,mid,'beast foot foot foot',.6),pack(10.6,left,'foot foot foot',1.08)),
  wave('窑口开闸','中路驮兽后跟密集山匪。右路是小股快兵，左路暂静。',
   pack(0,mid,'beast',1,{leadY:76}),pack(1,mid,'foot foot foot foot foot',.45),pack(6,right,'foot wolf foot'),pack(8.2,right,'wolf'),pack(10,mid,'beast foot foot foot foot',.55),pack(14,right,'foot wolf foot'),pack(20,mid,'foot foot foot',.5)),
  wave('两炉齐开','左路先挤出密队，右路驮兽随后堵路。中路间歇出快兵。',
   pack(0,left,'beast foot foot foot foot',.45),pack(3,right,'beast foot foot foot',.6),pack(5.5,mid,'foot wolf'),pack(10,left,'foot foot foot wolf foot',.55),pack(13,right,'foot foot foot foot',.6),pack(17,mid,'wolf foot'),pack(21,left,'foot foot foot',.6),pack(22,right,'foot wolf')),
  wave('烟幕冲关','中路密队、左翼滑翔兽先逼近。右翼快兵稍后跟上，最后一名铁盾兵独自押后。',
   pack(0,mid,'beast foot foot foot foot',.55,{leadY:68}),pack(1.3,left,'glider foot glider',1.17),pack(3.2,right,'buckler foot foot'),pack(7,mid,'foot foot foot foot foot',.51),pack(9.6,left,'glider wolf glider',1.16),pack(14.4,right,'wolf foot wolf',.93),pack(15,mid,'foot foot foot foot',.5),pack(17,right,'foot wolf'),pack(27,right,'buckler'))),
 pass('旧钟山道',3,[left,mid,right],fullRoster,3,'钟声引来疾行兽与滑翔兽。快兵穿过慢队，弓手与后卫各有机会。',
  wave('山寺早钟','左路疾行兽带头，一队滑翔兽从同一路上空飞过。',
   pack(0,left,'wolf foot wolf',1.2,{leadY:75}),pack(3.5,left,'glider glider',1.32),pack(7,left,'foot wolf foot',1.0)),
  wave('两脊回响','中路驮兽拖慢大队，右翼滑翔兽和疾行兽先后切入。',
   pack(0,mid,'beast foot foot',.88,{leadY:66}),pack(2,right,'glider wolf glider',1.0),pack(6.4,mid,'foot wolf foot',.9),pack(8.7,right,'wolf foot wolf',1)),
  wave('钟响两翼','右路连续冲出疾行兽，左路滑翔兽成对飞入；中路末尾出现驮兽。',
   pack(0,right,'wolf foot wolf',1.35,{leadY:62}),pack(3,left,'glider glider',1.5),pack(6,right,'wolf foot wolf foot',1),pack(9,left,'glider foot glider',1.3),pack(12,mid,'beast foot foot',1.1),pack(19,right,'wolf foot wolf'),pack(18,left,'glider glider')),
  wave('慢队掩护','中路驮兽为疾行兽掩护。左边快兵贴地冲，右边滑翔兽越过前排。',
   pack(0,mid,'beast foot wolf wolf',1.1),pack(2,left,'wolf foot wolf'),pack(5,right,'glider glider foot',1.5),pack(9,mid,'foot wolf foot wolf',.85),pack(12,left,'wolf foot foot'),pack(15,right,'glider wolf glider',1.25),pack(21,mid,'beast foot wolf'),pack(23,left,'foot wolf'))),
 pass('双旗隘关',2,[left,mid,right],fullRoster,3,'中路几支旗队轮番过隘。先试探路线，最后让铁盾护旗。',
  wave('哨旗过碑','中路只有一支旗队。能在石碑前截旗，也能把人放到右路等它。',
   pack(0,mid,'flag foot foot',.9,{squad:1,leadY:37}),pack(3.6,mid,'foot foot wolf',.65,{squad:1}),pack(7,mid,'foot wolf foot',.75,{squad:1})),
  wave('无旗暗渡','左路的铁盾掩护轻兵，右翼几只滑翔兽脱队先飞。',
   pack(0,left,'buckler foot foot',.83,{leadY:72}),pack(1.8,right,'glider glider',1.25),pack(6,left,'foot wolf foot'),pack(8.4,right,'glider wolf foot',1.1)),
  wave('第一面旗','中路旗队要右转，右路铁盾兵接应。左翼晚到的滑翔兽会越过前排。',
   pack(0,mid,'flag foot foot foot',.8,{squad:1}),pack(2,right,'foot foot wolf'),pack(3,right,'buckler'),pack(6,mid,'foot foot wolf',.72,{squad:1}),pack(8,left,'glider foot glider',1.25),pack(8.55,left,'glider'),pack(12,right,'foot foot foot'),pack(16,mid,'foot foot foot',.7,{squad:1}),pack(16,left,'glider'),pack(20,left,'glider foot wolf'),pack(21,right,'wolf')),
  wave('第二面旗','中路铁盾护旗，过碑会转向右路。滑翔兽全走左翼，右翼先到的都是地面兵。',
   pack(0,mid,'buckler',1,{leadY:59}),pack(1.7,mid,'flag foot buckler foot',1.05,{squad:2}),pack(3,right,'foot foot'),pack(5,right,'buckler'),pack(6,left,'wolf foot foot'),pack(8,left,'glider glider',3),pack(10,mid,'foot wolf foot',.8,{squad:2}),pack(13,right,'foot foot',2.6),pack(15.1,left,'glider'),pack(16,left,'glider foot glider',1.35),pack(18,left,'wolf'),pack(20,mid,'buckler foot foot',.8,{squad:2}),pack(22.4,left,'glider'))),
 pass('余烬要塞',3,[left,mid,right],fullRoster,3,'中央的铁盾阵掩护两翼。先守住山道，再给滑翔兽与疾行兽各留一手。',
  wave('城郊急哨','中路铁盾兵先到，同路快兵随后钻出。两翼不来敌。',
   pack(0,mid,'buckler foot',1.25,{leadY:72}),pack(2.5,mid,'foot wolf foot',.8),pack(7,mid,'buckler foot wolf',.95)),
  wave('前庭争渡','左翼滑翔兽抢先，右翼铁盾兵缓行；快慢两列都在城门前落到地面。',
   pack(0,left,'glider glider wolf',1.16,{leadY:60}),pack(1.8,right,'buckler foot foot',1.1),pack(6,left,'wolf glider foot',1.2),pack(9,right,'foot wolf foot',.9)),
  wave('盾墙压境','中路方盾步步推进，左路地面兵稍后来，末队换成滑翔兽。右路本波安静。',
   pack(0,mid,'buckler foot foot',1,{leadY:83}),pack(4,mid,'buckler foot foot'),pack(7,left,'foot wolf foot'),pack(12,mid,'buckler foot foot'),pack(16,left,'wolf foot foot'),pack(17.2,left,'glider glider glider',2.4)),
  wave('城下会师','中路铁盾阵穿城，两翼先走地面兵，随后滑翔兽和疾行兽交错冲关。',
   pack(0,mid,'buckler foot'),pack(2.4,mid,'foot'),pack(3.5,mid,'buckler'),pack(3,left,'foot wolf foot'),pack(7,right,'foot foot wolf'),pack(10,mid,'buckler foot foot buckler'),pack(14,left,'glider wolf glider',1.4),pack(17,right,'foot glider wolf glider wolf',1.5),pack(23.5,mid,'buckler foot foot')),
  wave('余烬合围','左路飞兽越阵，中路重盾压后，右路两批快兵借最后一队滑翔兽掩护。',
   pack(0,mid,'buckler foot foot',.8,{leadY:68}),pack(.9,left,'glider glider wolf',1.25),pack(2.8,right,'foot wolf foot',.73),pack(6,mid,'buckler foot foot buckler',1.17),pack(7.7,left,'foot glider glider',1.25),pack(10,right,'wolf foot wolf',.9),pack(10,mid,'foot foot buckler',.93),pack(14.2,left,'glider foot wolf',1),pack(17,right,'foot glider foot glider wolf',1.3)))
];
host.MossEncounters={STAGES};
if(typeof module==='object')module.exports=host.MossEncounters;
})(typeof window==='object'?window:globalThis);
