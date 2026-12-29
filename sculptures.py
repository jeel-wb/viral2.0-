import bpy as b, math as m, mathutils as mu,os
from math import pi,sin,cos
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.cycles.max_bounces=4
s.render.resolution_x=s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.film_transparent=True
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.render.image_settings.file_format='WEBP';s.render.image_settings.color_mode='RGBA';s.render.image_settings.quality=91
s.world.color=(.07,.09,.16)
def aim(o):o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
def mat(c,metal=.65,r=.23,emit=0):
 a=b.data.materials.new('surface');a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF').inputs
 for n,v in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',r),('Emission Color',(*c,1)),('Emission Strength',emit)]:p[n].default_value=v
 return a
dark=mat((.024,.035,.065));silver=mat((.65,.74,.87),.94,.16);paper=mat((.86,.82,.75),.24);red=mat((1,.006,.02),.36)
def finish(a,bevel=0):
 o=b.context.object;o.data.materials.append(a)
 if bevel:
  mod=o.modifiers.new('edge','BEVEL');mod.width=bevel;mod.segments=4
  o.modifiers.new('normal','WEIGHTED_NORMAL')
 else:
  for p in o.data.polygons:p.use_smooth=True
 return o
def box(pos,d,a,rot=(0,0,0),v=.06):
 b.ops.mesh.primitive_cube_add(location=pos,rotation=rot);o=b.context.object;o.scale=d;b.ops.object.transform_apply(location=False,rotation=False,scale=True);return finish(a,v)
def ball(pos,r,a):
 b.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,location=pos,radius=r);return finish(a)
def ring(r,w,a,rot=(0,0,0),z=0):
 b.ops.mesh.primitive_torus_add(major_segments=100,minor_segments=14,major_radius=r,minor_radius=w,rotation=rot,location=(0,0,z));return finish(a)
def logo(z):
 for pts in [[(-1,.64),(-.75,.64),(-.33,-.10),(-.025,.44),(-.50,.44),(-.38,.64),(.36,.64),(-.33,-.54)],[(.44,.64),(1,.64),(.89,.44),(.56,.44),(-.17,-.87),(-.30,-.65)]]:
  mesh=b.data.meshes.new('TVT');mesh.from_pydata([(x*1.42,y*1.42,z) for x,y in pts],[],[list(range(len(pts)))])
  o=b.data.objects.new('TVT',mesh);s.collection.objects.link(o);o.data.materials.append(red);o.modifiers.new('depth','SOLIDIFY').thickness=.21;be=o.modifiers.new('edge','BEVEL');be.width=.025;be.segments=3
for name,c in zip(['about','digital','contact','process','services','why','offline','branding','solutions','theory'],[(1,.41,.08),(.98,.7,.26),(.1,.59,1),(1,.16,.055),(.42,.72,1),(1,.34,.17),(.98,.42,.17),(.1,.28,.98),(.12,.93,.87),(.65,.4,1)]):
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
 b.ops.object.camera_add(location=(3,-5,10));s.camera=b.context.object;aim(s.camera);s.camera.data.type='ORTHO';s.camera.data.ortho_scale=5.25
 for loc,power,col,w in [((-4,-2,6),720,(.92,.95,1),4),((4,2,3),560,c,3),((-2,4,-2),1000,c,3),((4,-4,-2),510,(.55,.75,1),2)]:
  b.ops.object.light_add(type='AREA',location=loc);o=b.context.object;aim(o);o.data.energy=power;o.data.color=col;o.data.shape='RECTANGLE';o.data.size=w;o.data.size_y=.8
 a=mat(c,.59);light=mat(c,.3,.24,2.4)
 if name=='about':
  ball((0,0,0),.89,a)
  for i in range(6):ring(1.25+i*.17,.045 if i%2 else .085,[silver,a,light][i%3],(.35+i*.33,.48+i*.16,.6*i))
  for i in range(13):ball((2*cos(i*2.4),2*sin(i*2.4),.27*cos(i)),.06+.06*(i%3),[silver,a,dark][i%3])
 elif name=='digital':
  for i in range(4):box((0,0,i*.41-.75),(1.42,1.42,.12),[silver,dark,light,dark][i])
  for i in range(-6,7):
   for j in [-1,1]:
    box((i*.2,1.54*j,0),(.057,.22,.065),a);box((1.54*j,i*.2,0),(.22,.057,.065),a)
  ring(.86,.066,light,z=.78);ring(.98,.025,silver,z=.78);ball((0,0,.76),.58,a)
 elif name=='contact':
  box((0,0,0),(1.78,1.16,.18),a,v=.15)
  for j in [-1,1]:
   box((j*.84,.4,.19),(1.05,.044,.07),paper,(0,0,j*.65))
   box((j*1.14,-.51,.19),(.72,.032,.052),silver,(0,0,-j*.67))
  ball((1.33,.94,.21),.45,light);ring(2.11,.032,silver,(.95,.13,-.4))
 elif name=='process':
  for j in range(4):
   z=(j-1.5)*.83;ring(1.37,.11,[dark,a,silver,a][j],z=z);ring(1.17,.026,light,z=z)
   ball((1.37*cos(1.6*j),1.37*sin(1.6*j),z),.25,silver)
  ball((0,0,0),.69,a)
 elif name=='services':
  for j in range(3):
   for i in range(7):
    t=i*2*pi/7+j*.35;r=1.61-.25*abs(j-1)
    box((r*cos(t),r*sin(t),.93*(j-1)),(.59,.11,.418),[a,dark,silver][(i+j)%3],(0,0,t+pi/2))
  ball((0,0,.3),.8,light)
 elif name=='why':
  for i in range(3):ring(1.23,.205,[a,silver,dark][i],(.45+i*.79,.28,i*1.1),.56*(i-1))
  ball((0,0,.14),.73,light)
 elif name=='offline':
  for j in range(3):
   z=.55*(j-1);rot=(0,0,(j-2)*.29)
   box((0,0,z),(1.32,1.56,.22),paper,rot)
   for q in [-1,1]:box((0,0,z+q*.22),(1.36,1.6,.044),[a,silver,dark][j],rot)
  logo(.87)
 elif name=='branding':
  ring(1.95,.026,silver);ring(1.75,.065,a);logo(.27)
  for i in range(8):ball((1.96*cos(i*pi/4),1.96*sin(i*pi/4),0),.12,silver)
 elif name=='solutions':
  for x in [-1,1]:
   for y in [-1,1]:
    for z in [-1,1]:box((x*.74,y*.74,z*.74),(.63,.63,.63),[a,silver,dark][(x+y+z)%3],v=.14)
  ball((0,0,0),.76,light)
 else:
  logo(.28)
  for j in range(4):ring(1.84+j*.089,.021,[a,light,silver,a][j],(.24*j,.35*j,j*.34))
 s.render.filepath=os.path.abspath('public/sculptures/'+name+'.webp');b.ops.render.render(write_still=True)
