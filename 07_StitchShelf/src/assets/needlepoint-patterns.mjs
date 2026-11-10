// Original StitchShelf drawings. 0 is unstitched canvas, not a thread colour.
// Rows are drawn by hand; padding preserves the stated rectangular chart bounds.
const rows=(width,height,drawing)=>{
  const lines=drawing.trim().split('\n').map(r=>r.trim().replaceAll('.','0'));
  if(lines.length>height||lines.some(r=>r.length>width))throw Error('Drawing exceeds chart');
  const pad=Array(Math.floor((height-lines.length)/2)).fill('0'.repeat(width));
  const occupied=lines.flatMap(r=>[...r].flatMap((v,x)=>v==='0'?[]:[x]));
  const first=Math.min(...occupied),last=Math.max(...occupied);
  const margin=Math.floor((width-(last-first+1))/2);
  const chart=lines.map(r=>('0'.repeat(margin)+r.slice(first,last+1)).padEnd(width,'0'));
  return [...pad,...chart,...Array(height-pad.length-chart.length).fill('0'.repeat(width))];
};
const palette=(...colours)=>colours.map(([name,hex])=>({name,hex}));
export const needlepointPatterns=[
  {
    id:'clementine-pause',name:'Clementine pause',width:32,height:32,use:'Coaster centre',
    description:'A peeled-open clementine, a curl of leaf, and a little sunshine for your tea.',
    tip:'Work the cream pith first as a counting scaffold, then fill one segment at a time. The green leaf sits above the fruit.',
    finish:'Use as the centre of a backed mug-rug. The chart is a motif, not a complete coaster outline: choose a backing and border before cutting.',
    palette:palette(['tangerine','#d96f32'],['golden flesh','#efa747'],['warm pith','#fff0cc'],['leaf green','#56794e'],['deep rind','#ae4f2b']),
    rows:rows(32,32,`
....................4444
..................444444
................44444444
................444444
..........5555554444
.......5551111115555
.....5511133333311155
....51113322223331115
...5113322223322233115
..511332222233222233115
..513322222233222223315
.51132222222332222223115
.51332222222332222223315
.51322222222332222222315
.51333322223333222233315
.51333333333333333333315
.51322223333333322222315
.51322223322332222222315
.51332233222332222223315
.51132332222332222233115
..513332222233222223315
..511332222233222233115
...5113322223322233115
....51113322223331115
.....5511133333311155
.......5551111115555
..........555555`)
  },
  {
    id:'tea-at-three',name:'Tea at three',width:28,height:24,use:'Mug-rug centre',
    description:'A blue folk cup with a warm amber brew, waiting on its saucer.',
    tip:'Begin with the broad cup rim. Count the cream band from its left edge; stitch the handle after the bowl.',
    finish:'Set the cup into a fabric-backed mug-rug or a small framed panel. Add any stitched background separately; it is not included in the size table.',
    palette:palette(['ink blue','#365867'],['glazed blue','#7096a3'],['oat cream','#f1dfbc'],['tea amber','#b97b3d'],['soft clay','#b66e62']),
    rows:rows(28,24,`
...111111111111111111
...133444444444444331
...1111111111111111111111
...1222222222222222112211
...12222222222222221..2211
...12333333333333321..2211
...12331133113311321..2211
...1233113311331132112211
....12333333333332112211
....12222222222221.1111
.....122222222221
......1111111111
.......13333331
.......11111111
..5555555555555555555555
...55555555555555555555
.....5555555555555555`)
  },
  {
    id:'velvet-moth',name:'Velvet moth',width:26,height:22,use:'Hanging ornament',
    description:'Plum wings, ochre windows, and a quiet visitor for a small hanging.',
    tip:'Find the dark body at the centre, then count the paired wing shapes outward. Finish one wing before starting its mirror.',
    finish:'Mount in a small frame or back as a hanging ornament. Leave the empty wing notches unstitched; do not cut to the silhouette.',
    palette:palette(['velvet plum','#694b68'],['dusty mauve','#ac7e91'],['ochre gold','#ce9f57'],['linen light','#efdec5'],['cocoa body','#664d42']),
    rows:rows(26,22,`
.........55..55
..........5555
..1111....5555....1111
..122111..5555..111221
..12332111555511123321
..12333221555512233321
...123322155551223321
...122222155551222221
....1222115555112221
.....11111555511111
....1222115555112221
...124422155551224421
...124442155551244421
....1242215555122421
.....12211555511221
......111..55..111`)
  },
  {
    id:'woodland-pocket',name:'Woodland pocket',width:18,height:26,use:'Key fob panel',
    description:'A russet mushroom with cream gills and moss tucked around its feet.',
    tip:'Start at the cream gill band and build the cap upward in short rows. The broad stem makes a useful second landmark.',
    finish:'Back this flat panel with fabric and attach a key loop through the backing. It is not a folded strap pattern; hardware and seam allowances are extra.',
    palette:palette(['russet cap','#a94e39'],['copper light','#cf7f53'],['buttermilk','#f0dfbb'],['stem shadow','#b4a082'],['moss','#63754c']),
    rows:rows(18,26,`
.......1111
.....11122111
....1122222111
...112222222111
..11223322222111
..12223322222221
.1122222222222111
.1111111111111111
..33333333333333
...333344333333
......344443
......344443
......344443
......344443
......344443
......344443
...55.344443.55
..55553444435555
..55553333335555
...555555555555
.....55555555`)
  },
  {
    id:'holly-post',name:'Holly post',width:26,height:24,use:'Christmas gift ornament',
    description:'Two notched holly leaves, clustered berries, and a ribbon tied for giving.',
    tip:'Use the berry cluster as your centre landmark. Work the two greens in small leaf sections, then count down to the bow.',
    finish:'Back as a little Christmas gift ornament or mount on a fabric gift tag. Keep a margin around the leaves for mounting.',
    palette:palette(['deep holly','#355b4c'],['sage light','#789576'],['berry red','#af4852'],['ribbon rose','#d38885'],['ribbon cream','#f1dfc5']),
    rows:rows(26,24,`
...11..............11
...1111..........1111
..111221........122111
...112221......122211
..11122221....12222111
...11222211..11222211
....1122211111122211
.....11122111122111
......111133331111
........13333331
.........333333
.......333..333
.......333..333
....44445555554444
...4444455555544444
...4455445555445544
....44445555554444
.......445544
......44555544
.....4455..5544
.....4444..4444`)
  },
  {
    id:'fireside-stocking',name:'Fireside stocking',width:22,height:26,use:'Christmas hanging ornament',
    description:'A cranberry stocking with a knitted-looking cuff and a golden heel.',
    tip:'Begin with the cream cuff. The paired cranberry marks are two stitches wide; count the heel from the straight right edge.',
    finish:'Use as a flat Christmas ornament with a fabric back and hanging loop. The miniature motif is not a functional stocking or a sewing template.',
    palette:palette(['cranberry','#983e50'],['rose wool','#c46e77'],['cuff cream','#f5e4c6'],['old gold','#bd9653'],['pine green','#4f7360']),
    rows:rows(22,26,`
....5555
....55.55
....55.55
....333333333333
....331133113333
....331133113333
....333333333333
.....1111111111
.....1222222211
.....1222222211
.....1222222211
.....1222222211
.....1222222211
.....1222222211
.....1222222444
.....1222222444
....11222222444
...112222222444
..1122222222111
..1442222222111
..144422222111
...1444111111
....11111111`)
  },
  {
    id:'winter-dove',name:'Winter dove',width:26,height:24,use:'Christmas peace ornament',
    description:'A cream dove carrying a leafy sprig, with a blue wing folded close.',
    tip:'Start with the blue wing. The dark eye is a two-stitch mark, and the olive sprig uses short connected blocks.',
    finish:'Mount as a flat Christmas peace ornament or a small winter panel. Back the full rectangle rather than cutting between the tail feathers.',
    palette:palette(['warm feather','#d9c59f'],['winter blue','#7195a6'],['blue shadow','#4d6d80'],['olive sprig','#788156'],['beak gold','#c4974f']),
    rows:rows(26,24,`
...............1111
..............111111
.............11133111
.............1113311155
............1111111155
...........111111111..44
..........11111111...444
...11....111111111..44
...111111112222111144
....11111122222211144
.....111122233222114444
.....11112223322211..44
....111112222222111
...111111122222111
..111111111111111
..1111..11111111
..111....111111
.........55..55
.........55..55`)
  }
];
