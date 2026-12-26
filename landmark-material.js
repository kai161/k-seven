import * as T from "three";
// World-space texture remains fixed to the geometry during orbit and zoom.
export function landmarkMaterial(id) {
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 world;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nworld=position;",
      );
    shader.fragmentShader =
      `varying vec3 world;
float grain(vec2 p){
 vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float field(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
}
` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
vec2 uvStone=vec2(world.x+world.z*.67,world.y+world.z*.44);
float fine=field(uvStone*8.);
float mid=field(uvStone*1.8);
float ridge=field(uvStone*vec2(1.1,.11));
` +
          (id === "peaks"
            ? `
float moss=smoothstep(.46,.72,.46*ridge+.26*mid+.15*fine+.13*field(world.xz*.31));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.027,.115,.054),moss);
diffuseColor.rgb*=.32+.52*ridge+.39*mid+.54*fine;
`
            : id === "wall"
              ? `
diffuseColor.rgb*=.65+.35*fine+.23*mid;
`
              : `
if(world.y < -30.8) diffuseColor.rgb*=.7+.6*field(world.xz*vec2(.45,3.5));
`),
      );
    if (id !== "bund")
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <fog_fragment>",
        `#include <fog_fragment>
float mist=1.-smoothstep(${id === "peaks" ? "-33.,4." : "-27.,-3."},world.y+field(world.xz*.045)*10.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.81,.89,.9),mist*.94);
`,
      );
  };
  return mat;
}
