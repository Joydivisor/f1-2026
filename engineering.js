(() => {
  "use strict";

  const radians = Math.PI / 180;
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const mul = (a, k) => a.map(v => v * k);
  const dot = (a, b) => a.reduce((total, v, i) => total + v * b[i], 0);
  const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
  const unit = a => mul(a, 1 / (Math.hypot(...a) || 1));
  const xy = p => p.slice(0, 2).map(v => v.toFixed(1)).join(",");
  const roundPoint = (a, b, t) => [a * Math.cos(t), b * Math.sin(t)];
  const colors = {
    silver: ["#364959", "#597389", "#8fa5b8", "#b6cbd8"],
    pale: ["#455f77", "#708da4", "#adc3d1", "#d0e3e9"],
    steel: ["#23384c", "#3c556d", "#6686a1", "#8faec3"],
    carbon: ["#17252f", "#223645", "#344d5e", "#4d6878"],
    tyre: ["#111a23", "#1c2a36", "#293a47", "#3a4e5a"],
    mint: ["#22565c", "#337b7b", "#56b8ae", "#8ce3d3"],
    violet: ["#413860", "#594f7f", "#8273a8", "#ab9ad0"],
    copper: ["#60403b", "#8b5547", "#c27c57", "#e9a374"],
    red: ["#562c39", "#793847", "#a94d58", "#dc716e"],
  };
  const cyan = "#87eadb";

  class Scene {
    constructor({ azimuth, elevation, scale, center }) {
      const a = azimuth * radians, e = elevation * radians;
      this.horizontal = [-Math.sin(a), Math.cos(a), 0];
      this.vertical = [Math.cos(a) * Math.sin(e), Math.sin(a) * Math.sin(e), -Math.cos(e)];
      this.eye = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
      this.light = unit([.22, -.52, .95]);
      this.scale = scale;
      this.center = center;
      this.faces = [];
      this.ground = [];
      this.annotations = [];
      this.offset = [0, 0, 0];
      this.selected = false;
    }
    project(p) {
      return [this.center[0] + dot(p, this.horizontal) * this.scale, this.center[1] + dot(p, this.vertical) * this.scale];
    }
    inPart(offset, selected, draw) {
      this.offset = offset;
      this.selected = selected;
      draw();
      this.offset = [0, 0, 0];
      this.selected = false;
    }
    face(points, material, edge = true) {
      const normal = unit(points.reduce((sum, point, i) =>
        add(sum, cross(point, points[(i + 1) % points.length])), [0, 0, 0]));
      if (dot(normal, this.eye) < .015) return;
      const world = points.map(p => add(p, this.offset));
      const depth = world.reduce((sum, p) => sum + dot(p, this.eye), 0) / world.length;
      const tone = Math.max(0, Math.min(3, Math.floor(1.08 + dot(normal, this.light) * 2.8)));
      const stroke = this.selected ? "#74c9c2" : "#071421";
      const strength = this.selected ? .62 : .73;
      this.faces.push({
        depth,
        markup: '<polygon points="' + world.map(p => xy(this.project(p))).join(" ") +
          '" fill="' + colors[material][tone] + '"' +
          (edge ? ' stroke="' + stroke + '" stroke-opacity="' + strength + '" stroke-width="0.62"' : "") + '/>'
      });
    }
    line(points, color = "#7da2b6", width = 1, dashed = false, overlay = false, bias = .4) {
      const world = points.map(p => add(p, this.offset));
      const depth = world.reduce((sum, p) => sum + dot(p, this.eye), 0) / world.length + bias;
      const markup = '<polyline points="' + world.map(p => xy(this.project(p))).join(" ") +
        '" fill="none" stroke="' + color + '" stroke-width="' + width + '"' +
        (dashed ? ' stroke-dasharray="4 5"' : "") +
        ' stroke-linecap="round" stroke-linejoin="round"/>';
      if (overlay) this.annotations.push(markup);
      else this.faces.push({ depth, markup });
    }
    series(rings, material, caps = true, smooth = false) {
      for (let i = 0; i < rings.length - 1; i++) {
        const first = rings[i], next = rings[i + 1];
        for (let j = 0; j < first.length; j++) {
          const k = (j + 1) % first.length;
          this.face([first[j], first[k], next[k], next[j]], material, !smooth);
        }
      }
      if (caps) {
        this.face([...rings[0]].reverse(), material);
        this.face(rings[rings.length - 1], material);
      }
    }
    plate(outline, bottom, top, material, apply = p => p) {
      const area = outline.reduce((sum, [x, y], i) => {
        const [nextX, nextY] = outline[(i + 1) % outline.length];
        return sum + x * nextY - y * nextX;
      }, 0);
      const rim = area >= 0 ? outline : [...outline].reverse();
      this.series([bottom, top].map(z => rim.map(([x, y]) => apply([x, y, z]))), material);
    }
    block(x, y, z, w, d, h, material, chamfer = 3, apply) {
      const b = Math.min(chamfer, w / 4, d / 4);
      this.plate([
        [x + b, y], [x + w - b, y], [x + w, y + b], [x + w, y + d - b],
        [x + w - b, y + d], [x + b, y + d], [x, y + d - b], [x, y + b]
      ], z, z + h, material, apply);
    }
    body(sections, material, centerY = 0) {
      this.series(sections.map(([x, width, bottom, top]) => {
        const bevel = (top - bottom) * .26;
        return [
          [x, -.63 * width + centerY, bottom], [x, .63 * width + centerY, bottom],
          [x, width + centerY, bottom + bevel], [x, width + centerY, top - bevel],
          [x, .61 * width + centerY, top], [x, -.61 * width + centerY, top],
          [x, -width + centerY, top - bevel], [x, -width + centerY, bottom + bevel],
        ];
      }), material);
    }
    spin(center, axis, profile, material, { facets = 22, closed = false, caps = false } = {}) {
      const u = unit(cross(axis, Math.abs(axis[2]) > .8 ? [0, 1, 0] : [0, 0, 1]));
      const v = cross(axis, u);
      const rings = profile.map(([pos, radius]) => Array.from({ length: facets }, (_, i) => {
        const [a, b] = roundPoint(radius, radius, i / facets * Math.PI * 2);
        return add(add(add(center, mul(axis, pos)), mul(u, a)), mul(v, b));
      }));
      if (closed) rings.push(rings[0]);
      this.series(rings, material, caps, true);
    }
    rod(start, end, radius, material, facets = 9) {
      this.spin(start, unit(sub(end, start)), [[0, radius], [Math.hypot(...sub(end, start)), radius]],
        material, { facets, caps: true });
    }
    pipe(points, radius, material) {
      for (let i = 0; i < points.length - 1; i++) this.rod(points[i], points[i + 1], radius, material);
    }
    grid(x, y, z) {
      const set = (points, color, width) => {
        this.ground.push('<polyline points="' + points.map(p => xy(this.project(p))).join(" ") +
          '" fill="none" stroke="' + color + '" stroke-width="' + width + '"/>');
      };
      for (let i = -x; i <= x; i += 20)
        set([[i, -y, z], [i, y, z]], i % 60 === 0 ? "#47657976" : "#42617a30", 1);
      for (let j = -y; j <= y; j += 20)
        set([[-x, j, z], [x, j, z]], j % 60 === 0 ? "#47657976" : "#42617a30", 1);
      set([[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [-x, -y, z]], "#58778d70", 1);
      for (let i = -x; i <= x; i += 20)
        set([[i, y, z], [i, y + (i % 60 === 0 ? 7 : 4), z]], "#779caf80", 1);
    }
    shadow(x, y) {
      this.ground.unshift('<ellipse cx="' + x + '" cy="' + y + '" rx="246" ry="84" fill="#07121c" opacity=".5"/>');
    }
    label(number, anchor, tag, chosen) {
      const [x, y] = this.project(anchor);
      const [tx, ty] = tag;
      const sign = x < tx ? -1 : 1;
      const pivot = tx + sign * 25;
      this.annotations.push('<g class="callout' + (chosen ? " is-selected" : "") + '" data-callout="' + number + '">' +
        '<polyline points="' + xy([x, y]) + " " + xy([pivot, ty]) + " " + xy([tx, ty]) + '"/>' +
        '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="2.7"/>' +
        '<circle cx="' + tx + '" cy="' + ty + '" r="14"/>' +
        '<text x="' + tx + '" y="' + ty + '">' + String(number + 1).padStart(2, "0") + '</text></g>');
    }
    svg() {
      this.faces.sort((a, b) => a.depth - b.depth);
      return this.ground.join("") + this.faces.map(f => f.markup).join("") + this.annotations.join("");
    }
  }

  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];

  function power(explode, active, blend) {
    const sc = new Scene({ azimuth: 52, elevation: 30, scale: 1.65, center: [414, 259] });
    sc.shadow(418, 278);
    sc.grid(160, 100, -4);
    const s = explode;
    const offsets = [[0,0,37*s],[-47*s,0,16*s],[10*s,49*s,4*s],[65*s,0,-6*s]];
    sc.inPart(offsets[0], active === 0, () => {
      sc.block(-56,-24,16,139,48,24,"carbon",8);
      sc.block(-41,-24,9,109,48,12,"steel",6);
      sc.body([[-68,28,15,45],[-44,37,12,51],[-18,35,12,50],[6,26,15,40]],"silver");
      for (const side of [-1, 1]) {
        const angle = -side * 17 * radians;
        const bank = ([x,y,z]) => {
          const dy = y - side*12, dz = z - 38;
          return [x,side*12 + dy*Math.cos(angle) - dz*Math.sin(angle),38 + dy*Math.sin(angle) + dz*Math.cos(angle)];
        };
        sc.block(-42,side*22-13,38,119,26,23,"silver",5,bank);
        sc.block(-46,side*22-13,59,126,26,10,"pale",4,bank);
        sc.block(-38,side*22-8,69,111,16,5,"carbon",4,bank);
        sc.block(-38,side*22+8,65,112,4,4,"mint",1.5,bank);
        for (const x of [-21,15,51]) {
          sc.block(x-10,side*21-5,65,20,10,10,"steel",3,bank);
          sc.rod(bank([x,side*21,73]),bank([x,side*21,77]),3.3,"pale",9);
          for (const y of [side*22-10,side*22+10]) {
            sc.rod(bank([x+7,y,67]),bank([x+7,y,69]),1.3,"carbon",7);
          }
        }
        for (let x = -31; x <= 67; x += 14)
          sc.block(x,side*24-1,17,3,6,18,"steel",.6, bank);
      }
      sc.body([[-38,10,58,72],[-25,13,58,78],[54,13,55,72],[78,8,50,66]],"carbon");
      sc.rod([76,0,59],[91,0,55],7,"steel",16);
      for (let x = -24; x <= 66; x += 11)
        sc.line([[x,3,73],[x+2,-5,73]],"#7995a6",1.2);
    });
    sc.inPart(offsets[1], active === 1, () => {
      const turbine = [-86,0,56];
      sc.spin(turbine,X,[[-25,12],[-17,12],[-16,18],[-10,21],[1,21],[8,17],[16,15]],"copper",{facets:26,caps:true});
      sc.spin(add(turbine,[13,0,0]),X,[[-3,15],[1,19],[8,21],[16,19],[20,12],[22,10]],"silver",{facets:26,caps:true});
      sc.spin(add(turbine,[34,0,0]),X,[[0,7],[3,7]],"carbon",{facets:18,caps:true});
      for (const side of [-1, 1]) {
        for (const [i,x] of [-25,4,34].entries()) {
          const path = [[x,side*34,41],[x-5,side*(44+i*3),32],[x-22,side*(48+i*3),29],
            [x-47,side*(45+i*2),32],[-71,side*33,41],[-84,side*15,52]];
          sc.pipe(path,3.1,"copper");
          sc.rod([x+2,side*32,41],[x-7,side*36,40],4.1,"silver",12);
        }
        sc.pipe([[-80, side*13,64],[-61,side*16,73],[-42,side*20,78],[-32,side*20,71]],3.8,"steel");
      }
      sc.rod([-106,0,56],[-120,0,56],8.7,"steel",16);
    });
    sc.inPart(offsets[2], active === 2, () => {
      const motor = [55,26,26];
      sc.block(32,14,13,55,28,7,"carbon",4);
      sc.spin(motor,X,[[-18,12],[-15,16],[16,16],[21,12],[24,11]],"pale",{facets:24,caps:true});
      sc.spin(motor,X,[[22,11],[27,11],[28,8]],"copper",{facets:18,caps:true});
      sc.spin(motor,X,[[27,7],[36,7]],"steel",{facets:16,caps:true});
      for (let i = 0; i < 12; i++) {
        const [y,z] = roundPoint(15.8,15.8,i*Math.PI/6);
        sc.rod([40,26+y,26+z],[70,26+y,26+z],.75,"carbon",6);
      }
      sc.block(48,17,39,25,19,8,"mint",3);
      sc.rod([70,32,42],[76,38,43],2.1,"copper",8);
    });
    sc.inPart(offsets[3], active === 3, () => {
      sc.block(80,-32,4,65,64,5,"steel",4);
      sc.block(87,-26,9,48,52,21,"carbon",5);
      sc.block(89,-24,29,45,48,5,"violet",3);
      sc.block(92,1,34,33,18,8,"steel",2);
      for (let y = -18; y <= 18; y += 6) sc.block(96,y-1,34,28,2,2,"pale",.5);
      for (const y of [-21,21]) sc.rod([88,y,17],[80,y,17],3,"copper");
      sc.line([[95,-17,34.5],[129,-17,34.5]], "#a49bc8", 1.5);
    });
    const flowStart = add([90,19,39], offsets[3]);
    const flowEnd = add([64,40,48], offsets[2]);
    flowLine(sc,[flowStart,add(flowStart,[-10,15,5]),add(flowEnd,[8,15,2]),flowEnd],blend>.5,"#ffc08d");
    const tags = [[333,99],[647,133],[499,349],[134,324]];
    const anchors = [[37,-19,72],[-104,4,62],[60,40,34],[114,-15,33]];
    anchors.forEach((point,i)=>sc.label(i,add(point,offsets[i]),tags[i],active===i));
    return sc.svg();
  }

  function flowLine(scene, points, reverse = false, color = "#72d2e2") {
    const [first, midA, midB, last] = points.map(p => xy(scene.project(p)));
    const d = "M" + first + " C" + midA + " " + midB + " " + last;
    scene.annotations.push('<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.3" opacity=".29"/>');
    scene.annotations.push('<path class="flow-dash' + (reverse ? " flow-reverse" : "") + '" d="' +
      d + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-dasharray="7 15" opacity=".86"/>');
    const [px, py] = scene.project(reverse ? points[0] : points[3]);
    const [nx, ny] = scene.project(reverse ? points[1] : points[2]);
    const angle = Math.atan2(py - ny, px - nx) / radians;
    scene.annotations.push('<path d="M-6 -3L0 0 -6 3" fill="none" stroke="' + color +
      '" stroke-width="1.25" transform="translate(' + px.toFixed(2) + " " + py.toFixed(2) + ") rotate(" + angle.toFixed(2) + ')"/>');
  }


  function aroundY(pivot, degrees, chordScale = 1) {
    const cos = Math.cos(degrees * radians), sin = Math.sin(degrees * radians);
    return ([x, y, z]) => [pivot[0] + x * chordScale * cos + z * sin,
      pivot[1] + y, pivot[2] - x * chordScale * sin + z * cos];
  }

  function drawWheel(scene, center, width, radius, outside) {
    const half = width / 2;
    scene.spin(center, Y, [[-half,.65*radius],[-half,.86*radius],[-.91*half,.95*radius],
      [-.59*half,radius],[.59*half,radius],[.91*half,.95*radius],[half,.86*radius],
      [half,.65*radius]], "tyre", { facets: 24, closed: true });
    scene.spin(center, Y, [[-half,.64*radius],[half,.64*radius]], "carbon", { facets: 22, caps: true });
    const surface = add(center, [0, outside * (half + .35), 0]);
    scene.spin(surface, Y, [[-.6,.825*radius],[.6,.825*radius],[.6,.782*radius],[-.6,.782*radius]],
      "red", { facets: 24, closed: true });
    scene.rod(add(surface, [0,-1,0]), add(surface, [0,1,0]), radius * .19, "silver", 11);
    for (let spoke = 0; spoke < 7; spoke++) {
      const t = spoke * Math.PI * 2 / 7;
      const [inX, inZ] = roundPoint(radius*.19, radius*.19, t);
      const [outX, outZ] = roundPoint(radius*.58, radius*.58, t + .19);
      scene.rod(add(surface,[inX,0,inZ]), add(surface,[outX,0,outZ]), 1.65, "steel", 6);
    }
  }

  function fullCar(explode, active, opening) {
    const sc = new Scene({ azimuth: 53, elevation: 29, scale: 1.34, center: [399,253] });
    const move = [[42*explode,0,4*explode],[-41*explode,0,16*explode],[0,0,30*explode],
      [0,0,-14*explode],[0,34*explode,1.5*explode]];
    const frontFlap = aroundY([147,0,18], 37 - 31*opening);
    const rearFlap = aroundY([-185,0,88], 43 - 36*opening);
    sc.shadow(402,274);
    sc.grid(205,100,-11);

    sc.inPart(move[3], active===3, () => {
      sc.plate([[136,-19],[103,-31],[58,-47],[24,-66],[-74,-70],[-126,-62],[-166,-40],[-166,40],
        [-126,62],[-74,70],[24,66],[58,47],[103,31],[136,19]], 7, 12, "carbon");
      sc.body([[-168,36,10,23],[-143,44,9,17],[-118,43,11,14]], "steel");
      for (const sign of [-1,1]) {
        sc.line([[95,31*sign,12.3],[38,53*sign,12.3],[-13,66*sign,12.3],[-74,68*sign,12.3],
          [-141,56*sign,12.3]], "#74b5be", 1.25);
        for (const x of [-83,-65,-47,-30,-12,6]) sc.block(x,sign*58-2,12,8,4,1.8,"steel",.8);
        sc.block(28,sign*47-2,11,21,4,10,"carbon",1.2);
      }
      for (let y=-26;y<=26;y+=13) sc.block(-163,y-1,13,37,2,5,"carbon",.7);
    });

    sc.inPart(move[2], active===2, () => {
      sc.body([[-152,12,14,32],[-121,18,15,47],[-78,20,16,64],[-41,23,17,68],[-14,27,16,52],
        [17,24,16,46],[46,20,15,36],[87,14,14,30],[121,9,13,23]], "silver");
      sc.body([[-135,2,38,43],[-91,7,44,57],[-62,9,46,72],[-47,10,52,80],[-33,8,53,80]], "pale");
      sc.rod([-40,0,75],[-32,0,75],5.2,"carbon",12);
      sc.plate([[-24,-7],[-14,-12],[12,-11],[23,-7],[23,7],[12,11],[-14,12],[-24,7]], 47, 49, "tyre");
      for (const sign of [-1,1]) {
        const y = 35*sign;
        sc.body([[-133,8,14,21],[-108,15,14,31],[-59,21,14,40],[-15,21,15,40],[10,15,16,34],[29,9,19,27]],"silver",y);
        sc.body([[3,11,22,34],[15,9,23,32],[23,7,23,28]],"carbon",y);
        sc.line([[-127,y,25],[-91,y+11*sign,36],[-55,y+16*sign,40],[-18,y+14*sign,41],[6,y+9*sign,37]],"#81d8cd",1.55,false,false,1);
        for (const x of [-95,-84,-73,-62])
          sc.line([[x,y+7*sign,40],[x+4,y+14*sign,37]],"#1d3547",1.0);
        sc.pipe([[-23,18*sign,48],[-16,17*sign,62],[3,15*sign,65],[18,10*sign,60],[28,0,53],[33,0,43]],2.55,"pale");
        sc.rod([15,15*sign,43],[23,22*sign,51],1.2,"carbon");
        sc.block(21,22*sign-4,51,8,8,3,"steel",2);
      }
      sc.rod([-47,0,75],[-47,0,84],1.2,"steel");
      sc.rod([-44,-7,80],[-44,7,80],1.4,"mint",7);
    });

    sc.inPart(move[0], active===0, () => {
      sc.body([[91,14,13,29],[118,12,11,26],[148,8,10,18],[168,7,9,14]], "pale");
      sc.plate([[135,-76],[161,-76],[178,-64],[174,-22],[167,0],[174,22],[178,64],[161,76],[135,76],
        [139,48],[148,16],[151,0],[148,-16],[139,-48]], 6, 11, "carbon");
      for (const sign of [-1,1]) {
        sc.plate([[148,sign*10],[162,sign*13],[169,sign*63],[160,sign*75],[146,sign*73],[145,sign*52]], 10, 14,"steel");
        sc.plate([[-26,sign*12],[-11,sign*14],[0,sign*70],[-10,sign*74],[-26,sign*71],[-32,sign*45]], -2, 2.7, "mint",frontFlap);
        sc.plate([[130,sign*71],[161,sign*71],[174,sign*68],[167,sign*76],[132,sign*78]],7,24,"carbon");
        sc.line([[135,sign*72,24],[159,sign*71,24],[170,sign*69,22]],"#8cb0bb",1);
        sc.rod(frontFlap([-12,45*sign,2.5]),frontFlap([-12,45*sign,4.2]),1.3,"pale",8);
      }
    });

    sc.inPart(move[1], active===1, () => {
      for (const y of [-5,5]) sc.rod([-161,y,17],[-173,y,62],3.6,"carbon");
      sc.plate([[-188,-55],[-165,-56],[-150,-51],[-147,-26],[-146,26],[-150,51],[-165,56],[-188,55]],
        60, 65, "silver");
      sc.plate([[-4,-53],[14,-54],[26,-51],[29,-28],[29,28],[26,51],[14,54],[-4,53]], -2, 2.8, "mint", rearFlap);
      sc.plate([[0,-45],[11,-46],[26,-42],[26,42],[11,46],[0,45]], 2.8, 4.0, "pale",rearFlap);
      for (const sign of [-1,1]) {
        sc.plate([[-192,57*sign],[-151,53*sign],[-148,61*sign],[-187,65*sign]], 42, 90, "carbon");
        sc.line([[-190,64*sign,89],[-154,60*sign,89]],"#7cacbb",1.0);
        sc.rod([-186,59*sign,87],[-184,59*sign,88],2.25,"steel",9);
      }
    });

    for (const sign of [-1,1]) sc.inPart([0,sign*move[4][1],move[4][2]], active===4, () => {
      for (const [x,y,w,r] of [[105,59,23,27],[-110,59,29,29]]) {
        const hub = [x,(y-10)*sign,r+1];
        sc.rod([x-13,14*sign,35],hub,2.1,"carbon");
        sc.rod([x+13,14*sign,35],hub,2.1,"carbon");
        sc.rod([x+6,17*sign,21],hub,1.65,"steel",7);
        drawWheel(sc,[x,y*sign,r+1],w,r,sign);
      }
    });

    const wingFlows = [
      [move[0], [201,167,143,112], [20,22,29-7*opening,32-10*opening], 46],
      [move[1], [-132,-156,-185,-211], [81,82,75+6*opening,72+10*opening], 42],
    ];
    for (const [offset,x,z,span] of wingFlows) {
      for (const sign of [-1,1])
        flowLine(sc,x.map((p,i)=>add([p,span*sign,z[i]],offset)));
    }
    const anchors=[frontFlap([-17,-51,3]),rearFlap([22,32,4]),[6,-15,61],[-73,65,13],[105,69,32]];
    const tags=[[118,302],[689,113],[364,75],[622,336],[376,354]];
    anchors.forEach((point,i)=>sc.label(i,add(point,move[i]),tags[i],active===i));
    return sc.svg();
  }

  function aero(explode, active, blend) {
    const sc = new Scene({ azimuth: 26, elevation: 31, scale: 1.77, center: [404, 267] });
    sc.shadow(425, 266);
    sc.grid(100, 140, -2);
    const s = explode;
    const offsets = [[22*s,0,-2*s],[-18*s,0,49*s],[0,0,-4*s],[-35*s,0,20*s]];
    const hinge = [16,0,29];
    const flap = aroundY(hinge, 37 - blend*31);
    sc.inPart(offsets[0], active === 0, () => {
      sc.plate([[3,-113],[51,-114],[65,-100],[71,-52],[81,0],[71,52],[65,100],[51,114],[3,113],
        [11,70],[26,26],[32,0],[26,-26],[11,-70]], 11, 17, "carbon");
      for (const side of [-1, 1]) {
        sc.plate([[27,side*18],[62,side*21],[53,side*100],[47,side*112],[15,side*109],[18,side*64]], 16, 20, "steel");
        sc.line([[51,side*109,20],[57,side*84,20],[66,side*39,19],[71,side*20,18]], "#77b3c3", 1.4);
        for (let v = 26; v <= 100; v += 15) sc.block(19,v*side-1,19,12,2,2,"steel",.5);
      }
    });
    sc.inPart(offsets[1], active === 1, () => {
      for (const side of [-1, 1]) {
        sc.plate([[-31,side*17],[-4,side*19],[10,side*38],[4,side*109],[-13,side*111],[-25,side*85]], -2, 2, "mint", flap);
        sc.plate([[-18,side*20],[-4,side*21],[4,side*38],[0,side*107],[-10,side*110],[-17,side*80]], 2, 4, "pale", flap);
        sc.plate([[-40,side*22],[-32,side*26],[-21,side*105],[-32,side*107],[-38,side*81]], 0, 3, "steel", flap);
        sc.rod(add(hinge,[0,side*24,0]), add(hinge,[0,side*109,0]), 2.75, "carbon");
        for (const y of [26,62,99]) {
          sc.rod(flap([-4,side*y,3]), flap([-4,side*y,4.1]), 1.55, "carbon", 9);
        }
      }
    });
    sc.inPart(offsets[2], active === 2, () => {
      for (const side of [-1, 1]) {
        sc.plate([[-14,side*108],[15,side*107],[48,side*110],[57,side*115],[31,side*121],[-12,side*120]], 13, 53, "carbon");
        sc.plate([[-12,side*107],[15,side*106],[48,side*109],[54,side*114],[31,side*120],[-11,side*119]], 53, 57, "steel");
        sc.line([[-9,side*120,48],[26,side*121,48],[47,side*116,48]], "#78b0c4", 1.3);
        for (const x of [1,18,35]) {
          sc.rod([x,side*120,32],[x,side*122,32],1.4,"pale",8);
        }
        sc.block(-1,side*68-3,19,9,6,8,"steel",1.3);
      }
    });
    sc.inPart(offsets[3], active === 3, () => {
      sc.body([[-112,25,26,73],[-83,24,22,63],[-47,21,19,52],[-20,18,18,43],
        [13,16,17,35],[45,13,17,24],[71,8,15,21]], "pale");
      for (const side of [-1,1]) {
        sc.block(16,side*12-2,14,21,4,10,"steel",1);
        sc.rod([-60,side*19,34],[-48,side*52,28],2.25,"carbon");
        sc.rod([-38,side*18,35],[-48,side*52,28],2,"steel");
        sc.line([[-87,10*side,64],[-47,9*side,53],[-10,7*side,43],[27,6*side,32]], "#66b9be", 1.15);
      }
    });
    for (const y of [-89,-54,54,89]) {
      const z = 24 + (1-blend)*19;
      flowLine(sc,[[94,y,26],[42,y,28],[-15,y,z+7],[-70,y,z]],false);
    }
    const tags = [[147,337],[161,169],[649,300],[627,112]];
    const anchors = [[47,-67,20],flap([-20,-75,3]),[26,118,48],[-74,10,65]];
    anchors.forEach((point,i) => sc.label(i,add(point,offsets[i]),tags[i],active===i));
    return sc.svg();
  }

  const rearProfiles = {
    ferrari: { paint: "red", rise: -8, lift: 17, pivot: 14, sign: -1 },
    redBull: { paint: "violet", rise: 24, lift: 16, pivot: -13, sign: 1 },
    mclaren: { paint: "copper", rise: 12, lift: 14, pivot: -7, sign: 1 },
  };
  const wingTeams = ["ferrari", "redBull", "mclaren"];

  function rearWing(explode, active, opening, profileKey, showPath = false) {
    const scene = new Scene({ azimuth: 36, elevation: 25, scale: 1.70, center: [400, 286] });
    const variant = rearProfiles[profileKey];
    const offsets = [[19*explode,0,4*explode],[-22*explode,0,34*explode],
      [0,24*explode,0],[0,0,-14*explode]];
    const span = 98;
    scene.shadow(403, 297);
    scene.grid(100, 120, -14);

    scene.inPart(offsets[0], active === 0, () => {
      scene.plate([[-40,-100],[-12,-103],[31,-97],[38,-84],[43,-44],[42,44],[38,84],
        [31,97],[-12,103],[-40,100],[-36,66],[-30,0],[-36,-66]], 49, 55, "carbon");
      scene.plate([[-32,-99],[-6,-99],[32,-89],[38,-66],[41,0],[38,66],[32,89],[-6,99],
        [-32,99],[-25,62],[-22,0],[-25,-62]], 55, 59, "steel");
      scene.plate([[25,-92],[35,-87],[42,-60],[44,0],[42,60],[35,87],[25,92],[32,56],[34,0],[32,-56]],
        59, 62, "pale");
      for (const side of [-1,1]) {
        scene.line([[-28,90*side,59],[-18,62*side,60],[-11,29*side,60],[0,0,60]],"#9db9c5",1.15);
        for (const y of [48,63,78,93]) scene.block(-19,y*side-1,59,9,2,1.4,"carbon",.4);
      }
    });

    const hingeAt = travel => [variant.pivot, 0, 85 + variant.rise * travel + variant.lift * Math.sin(Math.PI * travel)];
    const flapAt = travel => aroundY(hingeAt(travel), 25 + variant.sign * 180 * travel, .84);
    const mount = hingeAt(opening);
    const transform = flapAt(opening);
    scene.inPart(offsets[1], active === 1, () => {
      scene.plate([[-31,-span],[-5,-span],[29,-91],[34,-73],[35,-42],[38,0],[35,42],
        [34,73],[29,91],[-5,span],[-31,span],[-28,56],[-24,0],[-28,-56]], -3, 2.5, variant.paint, transform);
      scene.plate([[-27,-92],[4,-94],[26,-87],[32,-59],[34,0],[32,59],[26,87],[4,94],
        [-27,92],[-21,53],[-18,0],[-21,-53]], 2.5, 4.8, "steel", transform);
      scene.plate([[25,-92],[36,-88],[42,-57],[44,0],[42,57],[36,88],[25,92],[30,53],[33,0],[30,-53]], -2.5, 1, variant.paint, transform);
      scene.rod([mount[0],-102,mount[2]],[mount[0],102,mount[2]], 2.05,"steel");
      for (const y of [-88,-55,0,55,88]) {
        scene.rod(transform([-6,y,4.8]),transform([-6,y,6.8]),1.3,"pale",8);
        scene.rod(transform([24,y,4.6]),transform([24,y,6.1]),1.3,"carbon",8);
      }
    });

    for (const side of [-1,1]) scene.inPart([0,offsets[2][1]*side,0], active === 2, () => {
      const mountSide = ([x,z,y]) => [x, -y * side, z];
      const outline = [[-49,30],[-44,85],[-30,106],[14,104],[39,91],[43,68],[37,39],[20,25],[-30,24]];
      scene.plate(outline, -side*111, -side*104,"carbon",mountSide);
      scene.plate([[-42,81],[-29,102],[13,100],[34,89],[28,84],[15,91],[-30,92]],-side*112,-side*110,"steel",mountSide);
      for (const x of [-28,-10,10,28]) scene.rod([x,side*111,59],[x,side*112,59],1.45,"pale",8);
      scene.line([[-32,112*side,38],[12,112*side,40],[31,112*side,53]],"#7095a8",1.15);
    });

    scene.inPart(offsets[3], active === 3, () => {
      scene.block(-32,-38,3,75,76,8,"carbon",10);
      scene.block(-16,-19,11,36,38,9,"silver",5);
      for (const side of [-1,1]) {
        scene.rod([3,side*14,14],[-12,side*23,49],3.8,"silver",10);
        scene.block(-23,side*23-4,44,18,8,8,"steel",2);
        scene.rod([10,side*13,19],[11,side*13,21.5],1.6,"pale",8);
      }
      if (profileKey === "mclaren") {
        scene.block(-15,-8,58,26,16,12,"copper",3);
        scene.rod([-1,0,66],[mount[0],0,mount[2]],2.45,"copper",10);
      }
    });

    const directionZ = 59 + 17*(1-opening);
    for (const y of [-66, -37, 37, 66]) {
      flowLine(scene,[[87,y,67],[39,y,66],[-26,y,directionZ],[-78,y,directionZ]],false);
    }
    if (showPath) {
      const guide = Array.from({length: 19}, (_, i) => add(flapAt(i/18)([37,-96,2]), offsets[1]));
      scene.line(guide, "#e7ab76", 1.1, true, true);
    }
    const anchors = [[37,63,59],transform([-4,-58,5]),[6,111,93],[8,13,17]];
    const tags = [[133,317],[184,116],[660,146],[658,334]];
    anchors.forEach((point, i) => scene.label(i, add(point, offsets[i]), tags[i], active === i));
    return scene.svg();
  }

  const regulationSource = "https://www.fia.com/news/f1s-new-era-everything-you-need-know-about-how-fia-making-formula-1-more-competitive-more";
  const aeroSource = "https://www.formula1.com/en/latest/article/2026-regulations-explained-all-you-need-to-know-about-f1s-new-aerodynamics.7IAt0auc32UkCEFE5ypkTB";
  const wingComparison = "https://www.formula1.com/en/latest/article/how-ferrari-and-red-bulls-innovative-upside-down-rear-wings-compare.1ZguF0OkLRJNIlWvt7C0HY";
  const wingParts = [
    ["Fixed mainplane", "The mainplane stays in place as the upper profiles move to change the slot opening."],
    ["Rotating profiles", "The movable element sets a higher-downforce profile in corners and opens a wider air gap along designated straights."],
    ["Endplates", "Their upper edges give a visible reference for the relative positions of the open flaps."],
    ["Pylon & mounts", "The supports connect the wing to the chassis. McLaren retained a centrally mounted actuator on its H-Wing."],
  ];
  const studies = {
    car: {
      title: "Full-car Straight Mode",
      model: "2026 chassis / Coordinated active aero",
      intro: "Switch the assembled car into Straight Mode. Watch the front flaps flatten and the rear wing open together for lower drag.",
      description: "A full 2026 Formula 1 car with movable front and rear wing elements in Corner and Straight modes.",
      links: [aeroSource, regulationSource],
      spread: 0,
      motion: "opening",
      parts: [
        ["Front wing", "In Straight Mode, the movable flaps on both sides of the nose move to lower incidence. That helps keep the car balanced as the rear wing opens."],
        ["Rear wing", "The flap opens a wider slot above the fixed mainplane. In Corner Mode the wing returns to its higher-downforce configuration."],
        ["Survival cell & halo", "The cell surrounds the driver. The halo spans the cockpit and the sidepods carry cooling air."],
        ["Floor & diffuser", "The floor guides airflow below the car. The diffuser lets the flow expand towards the rear."],
        ["Wheels & suspension", "The wishbones transfer loads between the wheels and chassis. The suspension holds the tyres in contact with the track."],
      ],
      render: (spread, part, _mode, travel) => fullCar(spread, part, travel),
    },
    power: {
      title: "A different heart",
      model: "Honda RA626H / Hybrid architecture",
      intro: "The 1.6-litre turbo V6 stays. The MGU-K grows to 350 kW peak power, up from 120 kW in the previous formula.",
      description: "Exploded turbo V6, turbocharger, MGU-K and energy store with reversible energy-flow arrows.",
      links: ["https://honda.racing/f1/machines/pu-2026", regulationSource],
      spread: 51,
      parts: [
        ["V6 engine block", "Two banks of three cylinders drive the crankshaft. The V6 runs on fuel meeting the FIA’s sustainability criteria."],
        ["Turbocharger", "Exhaust gas spins the turbine, which drives the intake compressor through a shared shaft. The 2026 architecture removes the MGU-H."],
        ["MGU-K", "The motor-generator helps drive the car when deploying power and recovers energy when slowing down."],
        ["Energy store", "The energy store supplies and accepts electricity. The inverter manages the exchange with the MGU-K."],
      ],
      modes: [
        ["Deploy", "Energy store → MGU-K → Drivetrain"],
        ["Recover", "Drivetrain → MGU-K → Energy store"],
      ],
      render: power,
    },
    aero: {
      title: "The front wing moves",
      model: "FIA front-wing concept",
      intro: "The 2026 front wing is 100 mm narrower, with simpler profiles and movable flap sections on both sides of the nose.",
      description: "Isometric front-wing assembly with a mode-controlled moving flap and airflow arrows.",
      links: [aeroSource, regulationSource],
      spread: 28,
      parts: [
        ["Fixed mainplane", "The mainplane stays in place while the flap elements change angle."],
        ["Movable flaps", "Corner Mode carries a steeper flap. Straight Mode opens the assembly to reduce drag on designated straights."],
        ["Endplates & supports", "The endplates define the wing’s outer edge. The supports hold the wing elements in place."],
        ["Nose & mounting pylons", "Pylons attach the wing assembly to the nose and transfer its loads into the chassis."],
      ],
      modes: [
        ["Corner Mode", "Corner Mode / Higher downforce"],
        ["Straight Mode", "Straight Mode / Lower drag"],
      ],
      render: aero,
    },
    rear: {
      title: "Two modes, one wing",
      model: "Ferrari SF-26 / Rear-wing positions",
      intro: "Front and rear active aero work together. Ferrari’s upper flap turns upside down in Straight Mode, leaving a larger opening.",
      description: "Ferrari-style rear-wing assembly moving between corner mode and its inverted straight-mode position.",
      links: ["https://www.formula1.com/en/video/2026-chinese-gp-fp1-ferrari-macarena-rear-wing-returns.1859520799326134909", wingComparison],
      spread: 22,
      parts: wingParts,
      modes: [
        ["Corner Mode", "Corner Mode / Shanghai FP1"],
        ["Straight Mode", "Straight Mode / Miami"],
      ],
      render: (spread, part, mode) => rearWing(spread, part, mode, "ferrari"),
    },
    macarena: {
      title: "The Macarena effect",
      model: "Ferrari · Red Bull · McLaren",
      intro: "Play the flip or move through it by hand. Ferrari’s leading edge rises first. Red Bull and McLaren rotate the other way.",
      description: "Three rear-wing profiles with a trace showing each flap's path from Corner Mode to Straight Mode.",
      links: [wingComparison, "https://www.mclaren.com/racing/formula-1/2026/italian-grand-prix/the-briefing/"],
      spread: 0,
      motion: "flip",
      parts: wingParts,
      modes: [
        ["Ferrari", "Miami / Flap below the endplate tops"],
        ["Red Bull", "Miami / Flap above the endplate tops"],
        ["McLaren", "H-Wing / Leading edge drops before rotation"],
      ],
      render: (spread, part, model, travel) => rearWing(spread, part, travel, wingTeams[model], true),
    },
  };

  const lab = document.querySelector("[data-lab]");
  if (!lab) return;

  const tabs = [...lab.querySelectorAll("[data-study]")];
  const panel = lab.querySelector(".lab-study");
  const art = lab.querySelector("[data-machine-art]");
  const slider = lab.querySelector("#explode");
  const spreadOutput = lab.querySelector("[data-explode-output]");
  const list = lab.querySelector("[data-part-list]");
  const switches = lab.querySelector("[data-modes]");
  const readout = lab.querySelector("[data-part-readout]");
  const modeNote = lab.querySelector("[data-mode-note]");
  const wingControls = lab.querySelector("[data-wing-controls]");
  const wingSlider = wingControls.querySelector("#wing-travel");
  const wingOutput = wingControls.querySelector("[data-wing-output]");
  const wingPlay = wingControls.querySelector("[data-wing-play]");
  const wingPositions = [...wingControls.querySelectorAll("[data-wing-position]")];
  const records = document.querySelector(".notebook-records");
  const notes = [...records.querySelectorAll("[data-notebook]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const states = Object.fromEntries(Object.entries(studies).map(([id, data]) =>
    [id, { spread: data.spread, part: 0, mode: 0, travel: 0 }]));

  const defaultStudy = tabs[0].dataset.study;
  let id = defaultStudy;
  let displayedMode = 0;
  let frame = 0;
  let animation = 0;
  let studyMotion;
  const current = () => studies[id];
  const state = () => states[id];

  function paint() {
    frame = 0;
    const data = state();
    art.innerHTML = current().render(data.spread / 100, data.part, displayedMode, data.travel);
  }

  function schedulePaint() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function changeSpread() {
    state().spread = Number(slider.value);
    spreadOutput.value = slider.value + "%";
    slider.style.setProperty("--range-fill", spreadOutput.value);
    slider.setAttribute("aria-valuetext", slider.value + " percent separated");
    schedulePaint();
  }

  function updatePart() {
    [...list.children].forEach((button, index) => button.setAttribute("aria-pressed", String(index === state().part)));
    readout.textContent = current().parts[state().part][1];
    schedulePaint();
  }

  function updateModes() {
    const info = current();
    const { travel, mode } = state();
    [...switches.children].forEach((button, index) => {
      const pressed = String(index === mode);
      if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
    });
    const percent = Math.round(100 * travel);
    const phase = travel === 0 ? "Corner Mode" : travel === 1 ? "Straight Mode" : "Transition";
    wingControls.hidden = !info.motion;
    if (info.motion) {
      wingPlay.textContent = info.motion === "flip" ? "Play flip" : "Play opening";
      wingSlider.value = percent;
      wingOutput.value = percent + "%";
      wingSlider.style.setProperty("--range-fill", wingOutput.value);
      wingControls.style.setProperty("--wing-progress", travel);
      wingSlider.setAttribute("aria-valuetext", percent + " percent, " + phase);
      for (const button of wingPositions) button.setAttribute("aria-pressed", String(travel === Number(button.dataset.wingPosition)));
    }
    if (id === "macarena") {
      const description = travel === 1 ? info.modes[mode][1] : phase;
      modeNote.textContent = info.modes[mode][0] + " / " + description;
    } else if (id === "car") {
      const description = travel === 0 ? "Higher downforce" : travel === 1 ? "Front and rear wings open" : "Both assemblies moving";
      modeNote.textContent = phase + " / " + description;
    } else {
      modeNote.textContent = info.modes?.[mode][1] ?? info.note;
    }
  }

  function animate(from, to, duration, update) {
    cancelAnimationFrame(animation);
    if (reducedMotion.matches || from === to) {
      update(to);
      return;
    }
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      if (t === 1) {
        update(to);
        return;
      }
      update(from + (to - from) * (t * t * (3 - 2 * t)));
      animation = requestAnimationFrame(step);
    };
    animation = requestAnimationFrame(step);
  }

  function selectMode(index) {
    state().mode = index;
    updateModes();
    if (id === "aero" || id === "rear") {
      animate(displayedMode, index, id === "rear" ? 540 : 300, value => {
        displayedMode = value;
        schedulePaint();
      });
    } else {
      displayedMode = index;
      schedulePaint();
    }
  }

  function updateTravel(travel) {
    state().travel = travel;
    updateModes();
    schedulePaint();
  }

  function moveWing(target) {
    animate(state().travel, target, current().motion === "flip" ? 980 : 680, updateTravel);
  }

  function drawControls() {
    list.replaceChildren(...current().parts.map(([name], index) => {
      const button = document.createElement("button");
      const tag = document.createElement("span");
      button.type = "button";
      button.dataset.part = index;
      tag.textContent = String(index + 1).padStart(2, "0");
      tag.setAttribute("aria-hidden", "true");
      button.append(tag, name);
      return button;
    }));
    switches.hidden = !current().modes;
    switches.replaceChildren(...(current().modes ?? []).map(([name], index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.mode = index;
      button.textContent = name;
      return button;
    }));
    switches.setAttribute("role", "group");
    switches.setAttribute("aria-label", id === "macarena" ? "Team" : "Operating mode");
  }

  function selectStudy(next, writeHash = false) {
    const previousIndex = tabs.findIndex(tab => tab.dataset.study === id);
    const nextIndex = tabs.findIndex(tab => tab.dataset.study === next);
    id = next;
    cancelAnimationFrame(animation);
    displayedMode = state().mode;
    const info = current();
    if (writeHash && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
    for (const tab of tabs) {
      const selected = tab.dataset.study === id;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected) panel.setAttribute("aria-labelledby", tab.id);
    }
    lab.querySelector("[data-model]").textContent = info.model;
    lab.querySelector("[data-study-title]").textContent = info.title;
    lab.querySelector("[data-study-intro]").textContent = info.intro;
    lab.querySelector("#diagram-title").textContent = info.title;
    lab.querySelector("#diagram-desc").textContent = info.description;
    lab.querySelector("[data-study-source]").href = info.links[0];
    lab.querySelector("[data-study-rules]").href = info.links[1];
    records.hidden = !notes.some(note => note.dataset.notebook === id);
    for (const note of notes) note.hidden = note.dataset.notebook !== id;
    drawControls();
    slider.value = state().spread;
    changeSpread();
    updateModes();
    updatePart();
    if (nextIndex !== previousIndex && !lab.hidden && !reducedMotion.matches) {
      const shift = Math.sign(nextIndex - previousIndex) * 10;
      studyMotion?.cancel();
      studyMotion = panel.animate([
        { opacity: .43, transform: `translateX(${shift}px)` },
        { opacity: 1, transform: "translateX(0)" },
      ], { duration: 320, easing: "cubic-bezier(.22, 1, .36, 1)" });
    }
  }

  function studyFromFragment() {
    const fragment = location.hash.slice(1);
    const note = notes.find(entry => entry.id === fragment);
    const key = note?.dataset.notebook ?? fragment;
    selectStudy(Object.hasOwn(studies, key) ? key : defaultStudy);
    if (note) requestAnimationFrame(() => note.scrollIntoView({ block: "start" }));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectStudy(tab.dataset.study, true));
    tab.addEventListener("keydown", event => {
      const available = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(available, event.key)) return;
      event.preventDefault();
      const next = tabs[available[event.key]];
      selectStudy(next.dataset.study, true);
      next.focus();
    });
  });
  slider.addEventListener("input", changeSpread);
  list.addEventListener("click", event => {
    const part = event.target.closest("[data-part]");
    if (!part) return;
    state().part = Number(part.dataset.part);
    updatePart();
  });
  art.addEventListener("click", event => {
    const part = event.target.closest("[data-callout]");
    if (!part) return;
    state().part = Number(part.dataset.callout);
    updatePart();
  });
  switches.addEventListener("click", event => {
    const mode = event.target.closest("[data-mode]");
    if (mode) selectMode(Number(mode.dataset.mode));
  });
  wingSlider.addEventListener("input", () => {
    cancelAnimationFrame(animation);
    updateTravel(Number(wingSlider.value) / 100);
  });
  wingPositions.forEach(button => {
    button.addEventListener("click", () => moveWing(Number(button.dataset.wingPosition)));
  });
  wingPlay.addEventListener("click", () => {
    updateTravel(0);
    moveWing(1);
  });
  document.querySelectorAll("[data-open-study]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectStudy(link.dataset.openStudy, true);
      lab.scrollIntoView({ block: "start" });
    });
  });
  window.addEventListener("hashchange", studyFromFragment);
  studyFromFragment();
  lab.hidden = false;
})();
