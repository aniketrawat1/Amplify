precision highp float;

uniform vec2 pointer;
uniform float seconds;
uniform float pixel;
varying vec2 point;

// A curved studio sweep with strip lights and a warm bounce from the floor.
vec3 studio(vec3 n) {
  vec3 v = reflect(vec3(0., 0., -1.), n);
  float y = v.y + .28 * v.x + .24 * sin(4.1 * v.x + v.z + seconds * .7);
  float sky = smoothstep(-.04, .04, y);
  float light = mix(.08, .96, sky);
  light += .81 * smoothstep(.05, .82, -y);
  light *= 1. - .9 * smoothstep(.005,.09, y-.39) * (1.-smoothstep(.52,.84,y));
  light += .65 * exp(-abs(y+.21)*28.) + .85 * exp(-abs(y-.5)*62.);
  light += .48 * pow(abs(v.x), 6.);
  // Keep the darkest folds bronze and let the studio lights approach ivory.
  vec3 gold = mix(vec3(.13,.056,.012), vec3(1.,.78,.34), smoothstep(.04,.96,light));
  return mix(gold, vec3(1.,.992,.91), smoothstep(.94,1.37,light));
}

void main() {
  vec2 p = point * 1.29;
  float r = length(p);
  float a = atan(p.y, p.x);
  float t = seconds;
  float fluid = 1. - smoothstep(.5,2.85,t);
  float wave = sin(3.*a + t*2.) + .6*sin(5.*a - 2.2*t) + .35*sin(8.*a + 1.4*t);
  float edge = 1. + .059 * wave * fluid;
  float d = edge - r;

  // Three smaller beads merge with the rim as the lacquer settles.
  vec3 colour = vec3(1.);
  if (d < -pixel) {
    for (int i=0; i<3; i++) {
      float k = float(i);
      float b = .49 + k*2.38 + .21*t;
      float size = (.044 - .011*k) * fluid;
      vec2 bead = p - vec2(cos(b),sin(b)) * (.87 + fluid*(.32-.022*k));
      if (length(bead) < size) {
        vec2 xy = bead/size;
        colour = studio(vec3(xy,sqrt(max(0.,1.-dot(xy,xy)))));
      }
    }
    gl_FragColor = vec4(colour, 1.);
    return;
  }

  vec2 radial = p / max(.0001,r);
  float phase = a + .13*sin(t*1.5) + pointer.x*.38;
  float groove = sin(r * 725. + sin(r * 65.)) * (1.-smoothstep(.004,.011,pixel));
  float bands = sin(r*89.)*.5 + sin(r*44.)*.5;
  float cut = smoothstep(.39,.41,r) * (1.-smoothstep(.949,.97,r));

  // Press the grooves from the centre out. Keep the moving meniscus reflective.
  float front = smoothstep(.56,2.92,t) * 1.18 - .04;
  float flow = front - r + .074*fluid*wave;
  float black = smoothstep(-.018,.061,flow);
  vec2 slopes = radial*(.28 + .1*sin(r*20.-t*4.+wave) + .003*groove*cut);
  slopes += vec2(sin(p.y*8. + t + wave*.66),cos(p.x*6. - t*1.3))*.24;
  slopes += radial*(1.7*exp(-max(d,0.)*23.) - .85*exp(-abs(flow)*29.));
  vec3 gold = studio(normalize(vec3(slopes + pointer*.22, .74)));
  gold *= .96 + .022*groove*cut + .06*bands;

  // Narrow record highlights stay aligned with the light while the label spins.
  float spec = pow(abs(cos(phase - .91)), 13.);
  float soft = pow(abs(cos(phase + .52)), 7.);
  float vinyl = .043 + .26*spec + .085*soft;
  vinyl += cut * (.028 + .014*bands + (.032 + .065*spec)*groove);
  float track = abs(fract((r-.41)*7.2) - .5);
  vinyl *= 1. - .64 * cut * (1. - smoothstep(.008,.04,track));
  vinyl += .21*exp(-abs(r-.976)*340.) + .09*exp(-abs(r-.392)*400.);
  vinyl += .12 * exp(-abs(r-.34)*310.);
  vec3 wax = vec3(vinyl*.98, vinyl, vinyl*1.035);
  colour = mix(gold, wax, black);
  colour *= .25 + .75*smoothstep(0.,.005,d);
  gl_FragColor = vec4(mix(vec3(1.),colour,smoothstep(-pixel,pixel,d)),1.);
}
