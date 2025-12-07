import define1 from "./30e1cdebaa5932f6@586.js";
import define2 from "./783375b53c3e5956@66.js";
import define3 from "./9bed702f80a3797e@402.js";
import define4 from "./5f374039eaaf2826@186.js";

function _1(md){return(
md`# The Great Bully Render-Off`
)}

function _2(md){return(
md`## Result`
)}

function _3($0){return(
$0
)}

function _render_button(Inputs,ewidth,render){return(
Inputs.button("Render", {
                                 value: null, 
                                 width: ewidth + "px",
                                 reduce: () => {render();
                                                return null; }})
)}

function _5(scene_select,$0,Event,md)
{  
  let scene = "";
  switch(scene_select)
  {
    default:
    case "Simple":
      scene = "Test Scene";
      break;
    case "Cornell Box":
      scene = "Cornell Box";
      break;
    case "MINI":
      scene = "MINI Cooper";
      break;
    case "Dummy":
      scene = "Dummy";
       $0.value = "dummy";
       $0.dispatchEvent(new Event("input", {bubbles: true}));
  }

  return md`**Scene:** ${scene}`;
  //viewof scene.value = "dummy";
  //viewof scene.dispatchEvent(new Event("input", {bubbles: true}));
}


function _6(md){return(
md`### Settings`
)}

function _scene_select(Inputs){return(
Inputs.radio(["MINI"], {label: "Scene to Render", value: "MINI"})
)}

function _cam_view_update_src(){return(
`
  let forward = normalize(camera.gaze);
  let up = normalize(camera.up);
  let right = cross(forward, up);
  let upOrtho = cross(right, forward);

  camera.basis.xhat = right;
  camera.basis.yhat = upOrtho;
  camera.basis.zhat = forward;

  let pc = camera.origin + camera.f * camera.basis.zhat;

  viewport.origin = pc - 0.5 * viewport.width * camera.basis.xhat - 0.5 * viewport.height * camera.basis.yhat;

  image.pixel_width = viewport.width  / f32(image.width);

  image.pixel_height = viewport.height / f32(image.height);
`
)}

function _generate_ray_src(){return(
`
fn generate_ray(i : u32, j : u32) -> ray_struct
{
  var ray : ray_struct;

  let u = (f32(i) + 0.5) * image.pixel_width;
  let v = (f32(j) + 0.5) * image.pixel_height;

  ray.origin = viewport.origin + u * camera.basis.xhat + v * camera.basis.yhat;

  ray.direction = normalize(ray.origin - camera.origin);

  return ray;
}
`
)}

function _sphere_src(){return(
`
fn intersect_sphere(ray : ray_struct, sphere : sphere_struct) -> hit_info_struct
{
  var hit_info = populate_hit(sphere.object_id);

  let transform = getObjectTransform(i32(sphere.object_id));
  let localRay = rayToLocal(ray, transform);

  let rc = localRay.origin;
  let a = dot(localRay.direction, localRay.direction);
  let b = 2 * dot(rc, localRay.direction);
  let c = dot(rc, rc) - 1;

  let dscrm = b * b - 4 * a * c;

  if (dscrm < 0)
  {
    hit_info.valid = false;
    return hit_info;
  }

  let t1 = (-b - sqrt(dscrm)) / (2 * a);
  let t2 = (-b + sqrt(dscrm)) / (2 * a);

  var t = t1;
  if (t1 < 0) { t = t2; }
  if (t < 0)
  {
    hit_info.valid = false;
    return hit_info;
  }

  hit_info.valid = true;
  hit_info.distance = t;

  let normal_local = normalize(localRay.origin + t * localRay.direction);
  hit_info.normal = normal_local;

  return hit_info;
}
`
)}

function _plane_src(){return(
`
fn intersect_plane(ray : ray_struct, plane : plane_struct) -> hit_info_struct
{
  var hit_info = populate_hit(plane.object_id);

  let transform = getObjectTransform(i32(plane.object_id));

  let planeP = (transform * vec4f(plane.point,  1)).xyz;
  let planeN = normalize((transform * vec4f(plane.normal, 0)).xyz);

  let denom = dot(ray.direction, planeN);

  if (abs(denom) < 0.000001)
  {
    hit_info.valid = false;
    return hit_info;
  }

  let t = dot(planeP - ray.origin, planeN) / denom;

  if (t < 0)
  {
    hit_info.valid = false;
    return hit_info;
  }

  hit_info.valid = true;
  hit_info.distance = t;
  hit_info.normal = planeN;

  return hit_info;
}
`
)}

function _box_src(){return(
`
fn intersect_box(ray : ray_struct, box : box_struct) -> hit_info_struct
{
  var hit_info = populate_hit(box.object_id);

  let transform = getObjectTransform(i32(box.object_id));
  let localRay = rayToLocal(ray, transform);

  let qlbn = vec3f(-0.5, -0.5, -0.5);
  let qrtf = vec3f( 0.5,  0.5,  0.5);

  let tlbn = (qlbn - localRay.origin) / localRay.direction;
  let trtf = (qrtf - localRay.origin) / localRay.direction;

  let v_tmin = min(tlbn, trtf);
  let v_tmax = max(tlbn, trtf);

  let s_tmin = max(v_tmin.x, max(v_tmin.y, v_tmin.z));
  let s_tmax = min(v_tmax.x, min(v_tmax.y, v_tmax.z));

  if (s_tmax < 0 || s_tmin > s_tmax)
  {
    hit_info.valid = false;
    return hit_info;
  }

  let t = select(s_tmin, s_tmax, s_tmin < 0.0);

  hit_info.valid = true;
  hit_info.distance = t;

  let hp = localRay.origin + t * localRay.direction;

  var local_n = vec3f(0, 0, 0);

  if (abs(hp.x - 0.5) < 0.001) { local_n = vec3f( 1,  0,  0); }
  else if (abs(hp.x + 0.5) < 0.001) { local_n = vec3f(-1,  0,  0); }
  else if (abs(hp.y - 0.5) < 0.001) { local_n = vec3f( 0,  1,  0); }
  else if (abs(hp.y + 0.5) < 0.001) { local_n = vec3f( 0, -1,  0); }
  else if (abs(hp.z - 0.5) < 0.001) { local_n = vec3f( 0,  0,  1); }
  else { local_n = vec3f( 0,  0, -1); }

  hit_info.normal = normalize((transform * vec4f(local_n, 0)).xyz);

  return hit_info;
}
`
)}

function _triangle_src(){return(
`
fn intersect_triangle(ray : ray_struct, triangle : triangle_struct) -> hit_info_struct
{
  var hit_info = populate_hit(triangle.object_id);

  let transform = getObjectTransform(i32(triangle.object_id));

  let p0 = (transform * vec4f(triangle.p0, 1)).xyz;
  let p1 = (transform * vec4f(triangle.p1, 1)).xyz;
  let p2 = (transform * vec4f(triangle.p2, 1)).xyz;

  let e10 = p1 - p0;
  let e20 = p2 - p0;
  let r00 = ray.origin - p0;

  let detM = dot(e10, cross(ray.direction, e20));

  if (abs(detM) < 0.000001)
  {
    hit_info.valid = false;
    return hit_info;
  }

  let detMt = dot(e20, cross(r00, e10));
  let detMa = dot(r00, cross(ray.direction, e20));
  let detMb = dot(ray.direction, cross(r00, e10));

  let a = detMa / detM;
  let b = detMb / detM;
  let t = detMt / detM;

  if (a < 0 || a > 1 || b < 0 || b > 1 || a + b > 1 || t < 0)
  {
    hit_info.valid = false;
    return hit_info;
  }

  hit_info.valid = true;
  hit_info.distance = t;

  let normal = normalize(cross(e10, e20));
  hit_info.normal = normal;

  return hit_info;
}
`
)}

function _set_color_src(){return(
`
// Sky Background
if (!hit_info.valid)
{
  let t = clamp(ray.direction.y * 2.0, 0.0, 1.0);

  let sky_bottom = vec3f(0.65, 0.75, 0.88);
  let sky_top = vec3f(0.25, 0.45, 0.70);

  color = mix(sky_bottom, sky_top, t);
}

// Everything Else
if (hit_info.valid)
{
  let mat = hit_info.material;
  var base = mat.albedo;

  if (mat.emissive) 
  {
    color += base;
  }
  else 
  {
    var N = normalize(hit_info.normal);
    let V = normalize(-ray.direction);

    let hit_point = ray.origin + hit_info.distance * ray.direction + 0.0001 * N;

    // Stone floor
    if (N.y > 0.9 && hit_point.y < -1.0)
    {
      base = stone_color(hit_point);
    }

    let ambient = 0.06 * base;

    let roughness = clamp(mat.roughness, 0.0, 1.0);
    let metallic = clamp(mat.metallic,  0.0, 1.0);
    let shininess = mix(8.0, 128.0, 1.0 - roughness);

    let diffuse_weight = 1.0 - metallic;
    let specular_weight = 0.0 * metallic;

    let F0_dielectric = vec3f(0.04, 0.04, 0.04);
    let F0 = mix(F0_dielectric, base, metallic);

    var result = ambient;

    // Fake sky bounce
    let skyBounce = vec3f(0.10, 0.12, 0.15) * max(N.y, 0.0);
    result = ambient + skyBounce * base;

    // Loop over lights
    for (var light_index : u32 = 0u; light_index < num_lights; light_index = light_index + 1u)
    {
      let L = normalize(get_light_dir(light_index, hit_point));

      let NdotL = max(dot(N, L), 0.0);
      if (NdotL <= 0.0) { continue; }

      let diffuse = diffuse_weight * base * NdotL;

      let H = normalize(L + V);
      let NdotH = max(dot(N, H), 0.0);
      let spec = specular_weight * F0 * pow(NdotH, shininess);

      result = result + 1.15 * diffuse + spec;
    }

    color = result;
  }
}
`
)}

function _global_src(){return(
`
fn getObjectTransform(object_id : i32) -> mat4x4f
{
  var transform = mat4x4f(
    vec4f(1, 0, 0, 0),
    vec4f(0, 1, 0, 0),
    vec4f(0, 0, 1, 0),
    vec4f(0, 0, 0, 1)
  );

  if (object_id >= 0)
  {
    var currentID = object_id;

    while (currentID >= 0)
    {
      let xform = xform_array[currentID];
      transform = transform * xform.transform;
      currentID = xform.parent;
    }
  }

  return transform;
}

fn inverseTRS(m : mat4x4f) -> mat4x4f
{
  let c0 = m[0].xyz;
  let c1 = m[1].xyz;
  let c2 = m[2].xyz;
  let t = m[3].xyz;

  let s = length(c0);
  let invS = 1 / s;

  let r0 = c0 * invS;
  let r1 = c1 * invS;
  let r2 = c2 * invS;

  let R = mat3x3f(r0, r1, r2);
  let R_inv = transpose(R);

  let invLinear = R_inv * invS;
  let inv_t = -(invLinear * t);

  return mat4x4f(
    vec4f(invLinear[0], 0),
    vec4f(invLinear[1], 0),
    vec4f(invLinear[2], 0),
    vec4f(inv_t, 1)
  );
}

fn rayToLocal(ray : ray_struct, transform : mat4x4f) -> ray_struct
{
  var localRay : ray_struct;

  let inv = inverseTRS(transform);

  let localOrigin = inv * vec4f(ray.origin, 1);
  localRay.origin = localOrigin.xyz / localOrigin.w;

  let localDirection = inv * vec4f(ray.direction, 0);
  localRay.direction = normalize(localDirection.xyz);

  return localRay;
}

// Perlin 2D Noise
fn hash2(p : vec2f) -> f32
{
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453123);
}

// Quintic fade (Perlin's smoothing function)
fn fade2(t : vec2f) -> vec2f
{
  return t * t * t * (t * (t * 6 - 15) + 10);
}

// Perlin 2D noise
fn noise2d(p : vec2f) -> f32
{
  let i = floor(p);
  let f = fract(p);

  let a = hash2(i);
  let b = hash2(i + vec2f(1, 0));
  let c = hash2(i + vec2f(0, 1));
  let d = hash2(i + vec2f(1, 1));

  let u = fade2(f);

  let ab = mix(a, b, u.x);
  let cd = mix(c, d, u.x);

  return mix(ab, cd, u.y);
}

// 4-octave FBM 
fn fbm(p : vec2f) -> f32
{
  var value : f32 = 0;
  var amplitude : f32 = 0.5;
  var freq : f32 = 1;

  for (var i : i32 = 0; i < 4; i = i + 1)
  {
    value = value + amplitude * noise2d(p * freq);
    freq = freq * 2;
    amplitude = amplitude * 0.5;
  }

  return value;
}

// Creates cracks
fn ridged(n : f32) -> f32
{
    return 1 - abs(n * 2 - 1);
}

fn stone_color(point : vec3f) -> vec3f
{
    let uv = point.xz * 0.6;

    let base_n = fbm(uv * 1.5);

    let crack_n = ridged(fbm(uv * 3.5));

    let cracks = pow(crack_n, 3.0);

    let grain = noise2d(uv * 12.0);

    // Base colors
    let dark_stone  = vec3f(0.45, 0.45, 0.48);
    let mid_stone   = vec3f(0.78, 0.78, 0.80);
    let light_stone = vec3f(0.95, 0.95, 0.97);

    let base_color = mix(mid_stone, light_stone, base_n);
    let cracked_color = mix(base_color, dark_stone, cracks);
    let out_color = cracked_color * (0.85 + 0.15 * grain);
    let brightened = out_color * 1.35;
    
    return brightened;
}
`
)}

function _pt_light_src(){return(
`
fn apply_point_light(point : vec3f, light : point_light) -> vec3f
{
  var out_color = vec3f(0, 0, 0);

  let toLight = light.origin - point;
  let dist2 = max(dot(toLight, toLight), 0.00001);

  let li = 1 / dist2;

  out_color = light.color * li;

  return out_color;
}
`
)}

function _dir_light_src(){return(
`
fn apply_directional_light(point : vec3f, light : directional_light) -> vec3f
{
  var out_color = vec3f(0, 0, 0);

  out_color = light.color;

  return out_color;
}
`
)}

function _area_light_src(){return(
`
fn apply_area_light(point : vec3f, light : area_light) -> vec3f
{
    var out_color = vec3f(0, 0, 0);

    // Quad Center
    let center = 0.25 * (light.p0 + light.p1 + light.p2 + light.p3);

    let L = center - point;
    let dist2 = max(dot(L, L), 0.0000);
    let Ldir = normalize(L);

    let e1 = light.p1 - light.p0;
    let e2 = light.p3 - light.p0;
    let normal = normalize(cross(e1, e2));

    let ndotl = dot(normal, -Ldir);
    if (ndotl <= 0) {
        return out_color;  // stays black
    }

    let A = length(cross(e1, e2));

    // Scaling factor
    let k = 1.0; 

    out_color = light.color * (ndotl * (k / (A * dist2)));

    return out_color;
}
`
)}

function _19(md){return(
md`## Helper Functions

These shader functions are helper functions; you do not need to change them but might use them.`
)}

function _20(md){return(
md`### Boolean Testing

[Comparing floating point numbers is hard](https://randomascii.wordpress.com/2012/02/25/comparing-floating-point-numbers-2012-edition/) due to many factors; direct comparison of two floats is not recommended. Thus, we have an "approximately" equal, not equal, and other functions here. So, instead of:

~~~wgsl
var a : f32, b : f32, c : f32;
// ... set a,b,c somewhere...

// Now test badly!
if(a == b && a < c) 
{
  // Do a thing
}
~~~
We approximate via \`approx_*\` functions:
~~~wgsl
var a : f32, b : f32;
// ... set a,b,c somewhere...

// More accurate
if(approx_equal(a,b) && approx_less(a, c)) 
{
  // Do a thing
}
~~~
This approach does not actually properly [propagate errors](https://www.pbr-book.org/3ed-2018/Shapes/Managing_Rounding_Error "Handling Rounding Error"); but to do so would require significantly more work. The functions provided are:
- \`approx_equal\`
- \`approx_not_equal\`
- \`approx_less_than\`
- \`approx_greater_than\`
- \`approx_less_equal\`
- \`approx_greater_equal\``
)}

function _21(tex,md){return(
md`### Schlick Approximation

If you wish to use the Schlick Approximation for Fresnel reflectance, here it is.
- \`fn schlick(f0 : vec3f, n_dot_v : f32) -> vec3f\`: Given the Fresnel reflectance at normal incidence ${tex`\mathrm{F}_0`} and the dot product of the normal ${tex`\mathbf{n}`} and the direction the ray came from (the *view* ${tex`\mathbf{v}`}), return the approximate reflectance of the object.`
)}

function _22(tex,md){return(
md`### Randomization

Some lighting models use randomization. Which function depends on what type of bounce you are doing:
- \`random_diffuse_dir(normal : vec3f) -> vec3f\`: Given the normal of the surface ${tex`\mathbf{n}`} on the side of the random ray, generate a random cosine weighted vector in the hemisphere over the surface.
- \`random_glossy_dir(normal : vec3f, shininess : f32) -> vec3f\`: Given the normal of the surface ${tex`\mathbf{n}`} on the side of the random ray and the Blinn-Phong shininess of the material, generate an appropriate glossy specular vector in the hemisphere over the surface.
- \`random_rough_dir(normal : vec3f, roughness : f32) -> vec3f\`: Given the normal of the surface ${tex`\mathbf{n}`} on the side of the random ray and roughness of the material, generate an appropriate rough specular vector in the hemisphere over the surface.`
)}

function _23(md){return(
md`## Settings`
)}

function _24(spancolor,image_color,html,viewport_color,md){return(
md`### Image Size

The ${spancolor(image_color, "image size")} is initially determined by the web page; the ${spancolor(image_color, "effective canvas width")} is initialized with the width or 600px (whichever is smaller) and the ${spancolor(image_color, "initial canvas height")} is set to the same value. If you wish to change these, you may do so here. These values are stored as ${spancolor(image_color, html`<code>image.width: u32`)} and ${spancolor(image_color, html`<code>image.height: u32`)} in the renderer shader.

Note: If you change this and then do not change the ${spancolor(viewport_color, "viewport")} to have proportional dimensions, you will get squishing/stretching. `
)}

function _ewidth(width){return(
Math.min(width,600)
)}

function _height(ewidth){return(
ewidth
)}

function _27(md){return(
md`## Implementation

Here are all the parts that you do not need to modify; these set up the WebGPU context, import libraries, etc. You may experiment changing these values, but things might break!`
)}

function _28(md){return(
md`### Update Scene

Simple functions to synchronize the different description when we update them (when we change which scene is selected)`
)}

function _resetScene($0,Event,$1){return(
() => 
{
  $0.value = "";
  $0.dispatchEvent(new Event("input", {bubbles: true}));
  $1.value = "";
  $1.dispatchEvent(new Event("input", {bubbles: true}));
}
)}

function _updateScene($0,Event){return(
function updateScene(value) {
  $0.value = $0.value + ($0.value == "" ? "" : "\n") + value;
  $0.dispatchEvent(new Event("input", {bubbles: true}));
}
)}

function _updateTransform($0,Event){return(
function updateTransform(value) {
  $0.value = $0.value + ($0.value == "" ? "" : "\n") + value;
  $0.dispatchEvent(new Event("input", {bubbles: true})); 
}
)}

function _updateCamera($0,$1,$2,$3,$4,Event){return(
(vp, fp, fl, u, g) => {
  $0.value = vp;
  $1.value = fp;
  $2.value = fl;
  $3.value = u;
  $4.value = g;
  
  $0.dispatchEvent(new Event("input", {bubbles: true}));
  $1.dispatchEvent(new Event("input", {bubbles: true}));
  $2.dispatchEvent(new Event("input", {bubbles: true}));
  $3.dispatchEvent(new Event("input", {bubbles: true}));
  $4.dispatchEvent(new Event("input", {bubbles: true}));
}
)}

function _33(md){return(
md`Now we actually do that updating`
)}

function _scene_status(scene_select,resetScene,updateScene,updateCamera,austin_mini_geometry,updateTransform)
{
    // TODO: Update scenes, camera
  switch(scene_select)
  {
    default:
    case "Simple":
      resetScene();
      updateScene("sphere -0.5 0 0 0.20");
      updateScene("sphere 0 0 0 0.20");
      updateScene("sphere 0.5 0 0 0.20");
      updateScene("plane 0 -0.2 0 0 1 0");
      updateCamera({width:1.5,height:1.5},
                   {x:0,y:-0.15,z:10},
                   9.75,
                   {x:0,y:1,z:0},
                   {x:0,y:0,z:-1});
      break;
    case "Cornell Box":
      resetScene();
      updateScene("plane 0 0 0 1 0 0");
      updateScene("plane 0 0 0 0 1 0");
      updateScene("plane 0 555 0 0 -1 0");
      updateScene("plane 555 0 0 -1 0 0");
      updateScene("plane 0 0 555 0 0 -1");
      updateScene("box 265 0 295 165 330 165");
      updateScene("sphere 212.5 82.5 147.5 82.5");
      updateScene("mesh 0 2");
      updateCamera({width:0.025,height:0.025},
                   {x:278.0125,y:272.9875,z:-799.965},
                   0.035,
                   {x:0,y:1,z:0},
                   {x:0,y:0,z:1});
      break;
    case "MINI":
      // Render the whole thing; add a bottom plane
      resetScene();
      for(const part in austin_mini_geometry.indices)
      {
        let [start, end] = austin_mini_geometry.indices[part];
        updateScene("mesh " + start/3 + " " + end/3);
      }
      updateScene("plane 0 -1.055 0 0 1 0");
      updateCamera({width:0.8284271247461901,height:0.8284271247461901},
                   {x:0,y:0,z:-6.5},
                   1,
                   {x:0,y:1,z:0},
                   {x:0,y:0,z:1});
      updateTransform(`0 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      updateTransform(`1 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      updateTransform(`2 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      updateTransform(`3 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      updateTransform(`4 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      updateTransform(`5 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      updateTransform(`6 -1 R 0 1 0 ${3.14158 / 180 * 45}`);
      break;
  }
  return "loaded";
}


function _35(md){return(
md`### WebGPU Initialization & Pipeline Creation

We initialize WebGPU if supported and then create a render pipeline as needed (when pipeline constants change).

Write-to-canvas info from [WebGPUFundamentals](https://webgpufundamentals.org/webgpu/lessons/webgpu-storage-textures.html#canvas-as-a-storage-texture "WebGPU Storage Textures: Canvas as a Storage Texture").`
)}

function _36(md){return(
md`#### Adapter

Create the WebGPU adapter if we have it`
)}

async function _adapter(){return(
await navigator.gpu?.requestAdapter()
)}

function _38(md){return(
md`### WebGPU Shader Chassis

We use a common base for the assignments.`
)}

function _40(md){return(
md`### Data Buffers

Update the vertex, index, material, and light buffers when the scene changes`
)}

function _vertex_buffer(device,scene_select,austin_mini_geometry,GPUBufferUsage)
{
  if(!device) return undefined;

  // Switch on scene_select (can be costly if done a lot, so don't)
  let vertexdata = new Float32Array([0,0,0, 0,0,0, 0,0]); // Dummy buffer
  switch(scene_select)
  {
    default:
    case "Simple":
      break;
    case "Cornell Box":
      // The light quad
      vertexdata = new Float32Array([343.0, 548.8, 227.0, 0, -1, 0, 0, 0,
                                     343.0, 548.8, 332.0, 0, -1, 0, 0, 0,
                                     213.0, 548.8, 332.0, 0, -1, 0, 0, 0,
                                     213.0, 548.8, 227.0, 0, -1, 0, 0, 0]);
      break;
    case "MINI":
      vertexdata = new Float32Array(austin_mini_geometry.vertexdata);
      break;
  }

  // Populate GPU buffers
  const vertex_buffer = device.createBuffer({
    size: vertexdata.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(vertex_buffer, 0, vertexdata);
  
  return vertex_buffer;
}


function _index_buffer(device,scene_select,austin_mini_geometry,GPUBufferUsage)
{
  if(!device) return undefined;

  // Switch on scene_select
  let indexdata = new Uint32Array([0, 0, 0]); // Dummy buffer
  switch(scene_select)
  {
    default:
    case "Simple":
      break;
    case "Cornell Box":
      // The Light Quad
      indexdata = new Uint32Array([0, 1, 2, 0, 2, 3]);
      break;
    case "MINI":
      indexdata = new Uint32Array(austin_mini_geometry.indexdata);
      break;
  }
  

  // Populate GPU buffers
  const index_buffer = device.createBuffer({
    size: indexdata.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(index_buffer, 0, indexdata);
  
  return index_buffer;
}


function _material_buffer(device,scene_select,austin_mini_geometry,GPUBufferUsage)
{
  if(!device) return undefined;

  // Switch on scene_select
  // Albedo, roughness, metallicness, index of refraction, and emissiveness
  // First 6 values are floats, last is int
  let materialdata = new ArrayBuffer(4 * 7); // Dummy buffer
  let materialdata_floats = undefined;
  let materialdata_uints = undefined;
  switch(scene_select)
  {
    default:
    case "Simple":
      materialdata = new ArrayBuffer(4 * 7 * 4); // 4 entries
      materialdata_floats = new Float32Array(materialdata);
      materialdata_uints = new Uint32Array(materialdata);
      // L sphere: Diffuse
      materialdata_floats.set([0.51,0.51,0.51], 7 * 0 + 0);
      materialdata_floats[7*0 + 3] = 0.90;
      materialdata_floats[7*0 + 4] = 0;
      materialdata_floats[7*0 + 5] = 1;
      materialdata_uints[ 7*0 + 6] = 0;
      // M sphere: Mirror
      materialdata_floats.set([1,1,1], 7*1 + 0);
      materialdata_floats[7*1 + 3] = 0.001;
      materialdata_floats[7*1 + 4] = 1;
      materialdata_floats[7*1 + 5] = 1;
      materialdata_uints[ 7*1 + 6] = 0;
      // R sphere: Rough
       materialdata_floats.set([1,1,1], 7*2 + 0);
      materialdata_floats[7*2 + 3] = 0.99;
      materialdata_floats[7*2 + 4] = 1;
      materialdata_floats[7*2 + 5] = 1;
      materialdata_uints[ 7*2 + 6] = 0;
     // plane
      materialdata_floats.set([0.85,0.85,0.85], 7 * 3 + 0);
      materialdata_floats[7*3 + 3] = 0.90;
      materialdata_floats[7*3 + 4] = 0;
      materialdata_floats[7*3 + 5] = 1;
      materialdata_uints[ 7*3 + 6] = 0;
      break;
    case "Cornell Box":
      materialdata = new ArrayBuffer(4 * 7 * 8); // 8 entries
      materialdata_floats = new Float32Array(materialdata);
      materialdata_uints = new Uint32Array(materialdata);
      // L wall
      materialdata_floats.set([1,0,0], 7 * 0 + 0);
      materialdata_floats[7*0 + 3] = 0.90;
      materialdata_floats[7*0 + 4] = 0;
      materialdata_floats[7*0 + 5] = 1;
      materialdata_uints[ 7*0 + 6] = 0;
      // Floor
      materialdata_floats.set([1,1,1], 7*1 + 0);
      materialdata_floats[7*1 + 3] = 0.90;
      materialdata_floats[7*1 + 4] = 0;
      materialdata_floats[7*1 + 5] = 1;
      materialdata_uints[ 7*1 + 6] = 0;
      // Ceiling
      materialdata_floats.set([1,1,1], 7*2 + 0);
      materialdata_floats[7*2 + 3] = 0.99;
      materialdata_floats[7*2 + 4] = 0;
      materialdata_floats[7*2 + 5] = 1;
      materialdata_uints[ 7*2 + 6] = 0;
      // R wall
      materialdata_floats.set([0,1,0], 7 * 3 + 0);
      materialdata_floats[7*3 + 3] = 0.90;
      materialdata_floats[7*3 + 4] = 0;
      materialdata_floats[7*3 + 5] = 1;
      materialdata_uints[ 7*3 + 6] = 0;
      // Back
      materialdata_floats.set([1,1,1], 7 * 4 + 0);
      materialdata_floats[7*4 + 3] = 0.90;
      materialdata_floats[7*4 + 4] = 0;
      materialdata_floats[7*4 + 5] = 1;
      materialdata_uints[ 7*4 + 6] = 0;
      // Box
      materialdata_floats.set([0.5,0.5,0.5], 7 * 5 + 0);
      materialdata_floats[7*5 + 3] = 0.90;
      materialdata_floats[7*5 + 4] = 0;
      materialdata_floats[7*5 + 5] = 1;
      materialdata_uints[ 7*5 + 6] = 0;
      // Sphere
      materialdata_floats.set([0.85,0.85,0.85], 7 * 6 + 0);
      materialdata_floats[7*6 + 3] = 0.001;
      materialdata_floats[7*6 + 4] = 0;
      materialdata_floats[7*6 + 5] = 1;
      materialdata_uints[ 7*6 + 6] = 0;
      // Light
      materialdata_floats.set([1,1,1], 7 * 7 + 0);
      materialdata_floats[7*7 + 3] = 0.001;
      materialdata_floats[7*7 + 4] = 1;
      materialdata_floats[7*7 + 5] = 1;
      materialdata_uints[ 7*7 + 6] = 1;
      break;
    case "MINI":
      materialdata = new ArrayBuffer(4 * 7 * 8); // 8 entries
      materialdata_floats = new Float32Array(materialdata);
      materialdata_uints = new Uint32Array(materialdata);
      var idx = 0;
      for(const part in austin_mini_geometry.materials)
      {
        materialdata_floats.set(austin_mini_geometry.materials[part].albedo, 
                                7 * idx + 0);
        materialdata_floats[7*idx + 3] = austin_mini_geometry.materials[part].roughness;
        materialdata_floats[7*idx + 4] = austin_mini_geometry.materials[part].metallic;
        materialdata_floats[7*idx + 5] = part == "Windows" ? 1.5 : 1;
        materialdata_uints[ 7*idx + 6] = 0;
        idx += 1;
      }
      // Plane material
      materialdata_floats.set([0.5,0.5,0.5], 7 * idx + 0);
      materialdata_floats[7*idx + 3] = 0.01;
      materialdata_floats[7*idx + 4] = 1.;
      materialdata_floats[7*idx + 5] = 1;
      materialdata_uints[ 7*idx + 6] = 0;
      break;
  }
  

  // Populate GPU buffers
  const material_buffer = device.createBuffer({
    size: materialdata.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(material_buffer, 0, materialdata);
  
  return material_buffer;
}


function _light_buffer(device,scene_select,GPUBufferUsage)
{
  if(!device) return undefined;

  // Switch on scene_select
  let lightdata = new ArrayBuffer(4 * 24); // Dummy buffer
  let lightdata_floats = new Float32Array(lightdata);
  let lightdata_uints = new Uint32Array(lightdata);
  switch(scene_select)
  {
    default:
    case "Simple":
      // One point light from above
      lightdata_uints[0] = 0;
      lightdata_floats.set([0, 1, 0, 10, 10, 10],1);
      break;
    case "Cornell Box":
      // One area light from above
      lightdata_uints[0] = 2;
      lightdata_floats.set([343.0, 548.8, 227.0,
                            343.0, 548.8, 332.0,
                            213.0, 548.8, 332.0,
                            213.0, 548.8, 227.0,
                            10, 10, 10],1); 
      console.log(lightdata_floats);
      break;
    case "MINI":
      // One directional light from 1,1,1
      lightdata_uints[0] = 1;
      lightdata_floats.set([-1, 1, -1, 10, 10, 10],1);
      break;
  }
  

  // Populate GPU buffers
  const light_buffer = device.createBuffer({
    size: lightdata.byteLength,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
  });
  device.queue.writeBuffer(light_buffer, 0, lightdata);
  
  return light_buffer;
}


function _45(md){return(
md`### The Austin Mini`
)}

function _47(austin_mini_geometry){return(
austin_mini_geometry
)}

function _48(md){return(
md`### TOC Generation  

Generates a table of contents of easy navigation.`
)}

function _50(md){return(
md`### Color Constants

We use a lot of colors; define constants to use for them. They are imported.`
)}

export default function define(runtime, observer) {
  const main = runtime.module();
  main.variable(observer()).define(["md"], _1);
  main.variable(observer()).define(["md"], _2);
  main.variable(observer()).define(["viewof gpu"], _3);
  main.variable(observer("render_button")).define("render_button", ["Inputs","ewidth","render"], _render_button);
  main.variable(observer()).define(["scene_select","viewof scene","Event","md"], _5);
  main.variable(observer()).define(["md"], _6);
  main.variable(observer("viewof scene_select")).define("viewof scene_select", ["Inputs"], _scene_select);
  main.variable(observer("scene_select")).define("scene_select", ["Generators", "viewof scene_select"], (G, _) => G.input(_));
  main.variable(observer("cam_view_update_src")).define("cam_view_update_src", _cam_view_update_src);
  main.variable(observer("generate_ray_src")).define("generate_ray_src", _generate_ray_src);
  main.variable(observer("sphere_src")).define("sphere_src", _sphere_src);
  main.variable(observer("plane_src")).define("plane_src", _plane_src);
  main.variable(observer("box_src")).define("box_src", _box_src);
  main.variable(observer("triangle_src")).define("triangle_src", _triangle_src);
  main.variable(observer("set_color_src")).define("set_color_src", _set_color_src);
  main.variable(observer("global_src")).define("global_src", _global_src);
  main.variable(observer("pt_light_src")).define("pt_light_src", _pt_light_src);
  main.variable(observer("dir_light_src")).define("dir_light_src", _dir_light_src);
  main.variable(observer("area_light_src")).define("area_light_src", _area_light_src);
  main.variable(observer()).define(["md"], _19);
  main.variable(observer()).define(["md"], _20);
  main.variable(observer()).define(["tex","md"], _21);
  main.variable(observer()).define(["tex","md"], _22);
  main.variable(observer()).define(["md"], _23);
  main.variable(observer()).define(["spancolor","image_color","html","viewport_color","md"], _24);
  main.variable(observer("ewidth")).define("ewidth", ["width"], _ewidth);
  main.variable(observer("height")).define("height", ["ewidth"], _height);
  main.variable(observer()).define(["md"], _27);
  main.variable(observer()).define(["md"], _28);
  main.variable(observer("resetScene")).define("resetScene", ["viewof scene","Event","viewof xforms"], _resetScene);
  main.variable(observer("updateScene")).define("updateScene", ["viewof scene","Event"], _updateScene);
  main.variable(observer("updateTransform")).define("updateTransform", ["viewof xforms","Event"], _updateTransform);
  main.variable(observer("updateCamera")).define("updateCamera", ["viewof viewport","viewof camera_origin","viewof focal_length","viewof up","viewof gaze","Event"], _updateCamera);
  main.variable(observer()).define(["md"], _33);
  main.variable(observer("scene_status")).define("scene_status", ["scene_select","resetScene","updateScene","updateCamera","austin_mini_geometry","updateTransform"], _scene_status);
  main.variable(observer()).define(["md"], _35);
  main.variable(observer()).define(["md"], _36);
  main.variable(observer("adapter")).define("adapter", _adapter);
  main.variable(observer()).define(["md"], _38);
  const child1 = runtime.module(define1).derive(["ewidth","height","adapter","cam_view_update_src","generate_ray_src","sphere_src","plane_src","box_src","triangle_src","set_color_src","pt_light_src","dir_light_src","area_light_src","vertex_buffer","index_buffer","material_buffer","light_buffer","global_src"], main);
  main.import("viewof gpu", child1);
  main.import("gpu", child1);
  main.import("device", child1);
  main.import("render_status", child1);
  main.import("viewof viewport", child1);
  main.import("viewport", child1);
  main.import("viewof camera_origin", child1);
  main.import("camera_origin", child1);
  main.import("viewof focal_length", child1);
  main.import("focal_length", child1);
  main.import("viewof up", child1);
  main.import("up", child1);
  main.import("viewof gaze", child1);
  main.import("gaze", child1);
  main.import("render", child1);
  main.import("viewof scene", child1);
  main.import("scene", child1);
  main.import("viewof xforms", child1);
  main.import("xforms", child1);
  main.import("tick", child1);
  main.import("error_log", child1);
  main.variable(observer()).define(["md"], _40);
  main.variable(observer("vertex_buffer")).define("vertex_buffer", ["device","scene_select","austin_mini_geometry","GPUBufferUsage"], _vertex_buffer);
  main.variable(observer("index_buffer")).define("index_buffer", ["device","scene_select","austin_mini_geometry","GPUBufferUsage"], _index_buffer);
  main.variable(observer("material_buffer")).define("material_buffer", ["device","scene_select","austin_mini_geometry","GPUBufferUsage"], _material_buffer);
  main.variable(observer("light_buffer")).define("light_buffer", ["device","scene_select","GPUBufferUsage"], _light_buffer);
  main.variable(observer()).define(["md"], _45);
  const child2 = runtime.module(define2);
  main.import("austin_mini_geometry", child2);
  main.variable(observer()).define(["austin_mini_geometry"], _47);
  main.variable(observer()).define(["md"], _48);
  const child3 = runtime.module(define3);
  main.import("toc", child3);
  main.variable(observer()).define(["md"], _50);
  const child4 = runtime.module(define4);
  main.import("x_color", child4);
  main.import("y_color", child4);
  main.import("z_color", child4);
  main.import("u_color", child4);
  main.import("v_color", child4);
  main.import("n_color", child4);
  main.import("camera_color", child4);
  main.import("viewport_color", child4);
  main.import("image_color", child4);
  main.import("ray_color", child4);
  main.import("object_color", child4);
  main.import("scene_color", child4);
  main.import("spancolor", child4);
  return main;
}
