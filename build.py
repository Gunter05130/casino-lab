import datetime,os,zoneinfo
R=os.path.dirname(os.path.abspath(__file__))+'/'
d=R+'src/'
p=open(d+'page.html').read()
p=p.replace('/*CORE*/',open(d+'core.js').read()+'\n'+open(d+'tutos.js').read()).replace('/*UI*/','\n'.join(open(d+f).read() for f in ['learn.js','perso.js','wallet.js','seance.js','fibplus.js','bots.js','pkdata.js','pkcore.js','pkgame.js','pkcoach.js','pkcontent.js','pklearn.js','pkui.js','pkcoach2.js','pkexpl.js','mathlab.js','cours.js','coursr.js','coursb.js','coursp.js','pkfiche.js','coursm.js','probgen.js','probcours.js','probcours2.js','probwhy1.js','probwhy2.js','probquiz.js','pkmath1.js','pkmath2.js','pkmath3.js','pkmath4.js','pkmquiz.js','coursq.js','t3d.js','t3dgame.js','sauvegarde.js','ui.js']))
p=p.replace('<script>/*THREE*/</script>','<script>'+open(d+'vendor/three.min.js').read().replace("console.warn('Scripts \"build/three.js\" and \"build/three.min.js\" are deprecated with r150+, and will be removed with r160. Please use ES Modules or alternatives: https://threejs.org/docs/index.html#manual/en/introduction/Installation'),",'void 0,')+'</script>',1)
assert p.count('__VERSION__')==1
p=p.replace('__VERSION__',datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Paris')).strftime('%d/%m/%Y à %H:%M'))
open(R+'index.html','w').write(p)
