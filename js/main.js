(function(){
  var L=window.LANGUE||{est:function(){return 'fr'},T:function(s){return s},MOIS:function(){return null},JOURS:function(){return null}},EN=function(){return L.est()==='en'};
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* ---------- page d'ouverture : disparaît seule après 2 s ---------- */
  var intro=$('#intro'),racine=document.documentElement;
  function finIntro(){if(!racine.classList.contains('intro-actif'))return;racine.classList.add('intro-sortie','hero-entree');setTimeout(function(){racine.classList.remove('intro-actif','intro-sortie');if(intro)intro.remove();setTimeout(function(){racine.classList.remove('hero-entree')},1400)},900)}
  if(racine.classList.contains('intro-actif')){setTimeout(finIntro,2000);intro.addEventListener('click',finIntro);window.addEventListener('keydown',finIntro,{once:true})}else if(intro){intro.remove()}

  /* ---------- menu ---------- */
  var entete=$('#entete'),menu=$('#menu'),burger=$('#burger');
  var flot=$('.flottant');
  function maj(){entete.classList.toggle('est-plein',window.scrollY>60);if(flot)flot.classList.toggle('est-visible',window.scrollY>window.innerHeight*0.9)}
  window.addEventListener('scroll',maj,{passive:true});maj();
  burger.addEventListener('click',function(){var o=menu.classList.toggle('est-ouvert');burger.setAttribute('aria-expanded',o)});
  $$('#menu a').forEach(function(a){a.addEventListener('click',function(){menu.classList.remove('est-ouvert');burger.setAttribute('aria-expanded','false')})});

  /* ---------- héros : une photo toutes les 3 secondes ---------- */
  var fonds=$$('.hero__fond'),i=0;
  if(fonds.length>1&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    setInterval(function(){fonds[i].classList.remove('est-actif');i=(i+1)%fonds.length;fonds[i].classList.add('est-actif')},3000);
  }

  /* ---------- apparition ---------- */
  var els=$$('.apparait');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('est-visible');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(e){io.observe(e)});
  }else{els.forEach(function(e){e.classList.add('est-visible')})}

  /* ---------- panneaux sauna / cabane / four / terrasse ---------- */
  var pans=$$('.panneau');
  function ouvrirPan(p){pans.forEach(function(x){x.classList.remove('est-ouvert')});p.classList.add('est-ouvert')}
  pans.forEach(function(p){
    p.addEventListener('click',function(){ouvrirPan(p)});
    p.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover) and (min-width:901px)').matches)ouvrirPan(p)});
  });

  /* ---------- espaces communs : 4 cases visibles, flèches pour voir les suivantes ---------- */
  (function(){
    var zone=$('#cases-communs'),g=$('#cases-g'),d=$('#cases-d');if(!zone||!g||!d)return;
    var cs=$$('.case',zone),N=4,deb=0,large=window.matchMedia('(min-width:1101px)');
    function afficher(anim){
      var oui=large.matches&&cs.length>N;
      cs.forEach(function(c,i){c.classList.toggle('est-cache',oui&&(i<deb||i>=deb+N))});
      g.hidden=!oui||deb===0;d.hidden=!oui||deb+N>=cs.length;
      if(anim&&oui){zone.classList.remove('cases--glisse');void zone.offsetWidth;zone.classList.add('cases--glisse')}
    }
    g.addEventListener('click',function(){deb=Math.max(0,deb-1);afficher(true)});
    d.addEventListener('click',function(){deb=Math.min(cs.length-N,deb+1);afficher(true)});
    if(large.addEventListener)large.addEventListener('change',function(){afficher(false)});
    afficher(false);
  })();

  /* ---------- carrousel des chambres ---------- */
  (function(){
    var piste=$('#chcar-piste');if(!piste)return;
    var sl=$$('.chcar__slide',piste),pts=$('#chcar-points');
    sl.forEach(function(s,k){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',L.T('Aller à '+s.querySelector('.chcar__nom').textContent));b.addEventListener('click',function(){aller(k)});pts.appendChild(b)});
    var mobCh=window.matchMedia('(max-width:700px)'),cur=0;
    function idx(){return mobCh.matches?cur:Math.round(piste.scrollLeft/piste.clientWidth)}
    function maj2(){var i=Math.round(piste.scrollLeft/piste.clientWidth);if(!mobCh.matches)cur=i;$$('button',pts).forEach(function(b,k){b.classList.toggle('est-actif',k===(mobCh.matches?cur:i))})}
    function aller(k){k=(k+sl.length)%sl.length;cur=k;if(mobCh.matches){piste.scrollLeft=k*piste.clientWidth;maj2()}else piste.scrollTo({left:k*piste.clientWidth,behavior:'smooth'})}
    $('#chcar-g').addEventListener('click',function(){aller(idx()-1)});
    $('#chcar-d').addEventListener('click',function(){aller(idx()+1)});
    piste.addEventListener('scroll',maj2,{passive:true});maj2();
  })();

  /* ---------- fenêtre des équipements ---------- */
  (function(){
    var m=$('#equip-modal'),o=$('#equip-ouvrir');if(!m||!o)return;
    function ouvrir(){m.hidden=false;document.body.classList.add('tiroir-ouvert');$('#equip-x').focus()}
    function fermer(){m.hidden=true;document.body.classList.remove('tiroir-ouvert');o.focus()}
    o.addEventListener('click',ouvrir);$('#equip-x').addEventListener('click',fermer);
    m.addEventListener('click',function(e){if(e.target===m)fermer()});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden)fermer()});
  })();

  /* ---------- visionneuse d'album ---------- */
  var ALBUMS={
    "ch-terrasse":{t:"La chambre de la terrasse",p:[["chambre-terrasse-lit","La chambre de la terrasse et son lit double"],["chambre-terrasse","La chambre de la terrasse : toile de Jouy, armoire verte et cheminée"]]},
    "ch-tropicale":{t:"La chambre tropicale",p:[["chambre-tropicale","La chambre tropicale, son lit de 180 cm et sa cheminée"]]},
    "ch-deux-lits":{t:"La chambre aux deux lits",p:[["chambre-deux-lits","La chambre aux deux lits simples et sa porte-fenêtre"]]},
    "ch-blanche":{t:"La chambre blanche",p:[["chambre-blanche","La chambre blanche et sa tête de lit rouge"]]},
    "ch-combles":{t:"La chambre des combles",p:[["chambre-combles","La chambre des combles, sous les poutres"]]},
    "sejour":{t:"Le séjour",p:[["sejour","Le séjour, son canapé et ses étagères"],["sejour-salon","Le coin salon du séjour"]]},
    "salle-a-manger":{t:"La salle à manger",p:[["salle-a-manger","La salle à manger : table ovale, cheminée et lustre"]]},
    "cuisine":{t:"La cuisine",p:[["cuisine","La cuisine équipée"],["cuisine-table","La cuisine, sa petite table et son grand placard en bois"]]},
    "entree":{t:"L'entrée et l'escalier",p:[["couloir","Le couloir de l'entrée, son carrelage noir et blanc et l'escalier"],["porte-entree","La porte d'entrée vitrée sous son lustre"],["escalier","L'escalier tournant sous son vitrail"]]},
    "salle-de-bain":{t:"La salle de bain",p:[["salle-de-bain","La salle de bain aux carreaux orange, avec baignoire et deux vasques"]]},
    "salle-d-eau":{t:"La salle d'eau",p:[["salle-d-eau","La salle d'eau aux carreaux bleus"]]},
    "wc":{t:"Les WC",p:[["wc-rdc","Les WC du rez-de-chaussée, avec lave-mains"],["wc-etage","Les WC de l'étage"]]},
    "dehors":{t:"Dehors",p:[["terrasse","La terrasse à balustres et la vue sur Murat"],["cour","La cour, avec sa table, ses chaises et son parasol"],["jardin-arbre","Le jardin, son grand arbre, ses chaises et le trampoline"],["jardin-pelouse","La pelouse du jardin et sa petite dépendance en brique"],["jardin-haut","Le haut du jardin, en pente"],["portail","Le portail en fer forgé et l'allée pavée qui monte à la villa"],["facade","La Villa Beau Séjour vue de l'avenue, derrière son mur de pierre et son portail"]]},
    "galerie":{t:"La villa en images",p:[["facade","La Villa Beau Séjour vue de l'avenue, derrière son mur de pierre et son portail"],["salle-a-manger","La salle à manger : table ovale, cheminée et lustre"],["escalier","L'escalier tournant sous son vitrail"],["chambre-terrasse","La chambre de la terrasse : toile de Jouy, armoire verte et cheminée"],["terrasse","La terrasse à balustres et la vue sur Murat"],["cuisine","La cuisine équipée"],["chambre-tropicale","La chambre tropicale, son lit de 180 cm et sa cheminée"],["couloir","Le couloir de l'entrée, son carrelage noir et blanc et l'escalier"],["jardin-arbre","Le jardin, son grand arbre, ses chaises et le trampoline"],["salle-de-bain","La salle de bain aux carreaux orange, avec baignoire et deux vasques"],["sejour","Le séjour, son canapé et ses étagères"],["chambre-deux-lits","La chambre aux deux lits simples et sa porte-fenêtre"],["cour","La cour, avec sa table, ses chaises et son parasol"],["chambre-combles","La chambre des combles, sous les poutres"],["porte-entree","La porte d'entrée vitrée sous son lustre"],["jardin-pelouse","La pelouse du jardin et sa petite dépendance en brique"]]}
  };
  var vis=$('#vis'),visImg=$('#vis-img'),visMini=$('#vis-mini'),visTitre=$('#vis-titre'),visCpt=$('#vis-cpt'),cur=null,pos=0,dernier=null;
  function montrer(n){
    var p=cur.p;pos=(n+p.length)%p.length;
    visImg.src='images/'+p[pos][0]+'.jpg';visImg.alt=L.T(p[pos][1]);
    visCpt.textContent=p.length>1?(pos+1)+' / '+p.length:'';
    $$('img',visMini).forEach(function(m,k){m.classList.toggle('est-actif',k===pos)});
  }
  function ouvrirAlbum(cle,debut){
    cur=ALBUMS[cle];dernier=document.activeElement;visTitre.textContent=L.T(cur.t);
    visMini.innerHTML='';
    cur.p.forEach(function(ph,k){var m=document.createElement('img');m.src='images/'+ph[0]+'.jpg';m.alt='';m.addEventListener('click',function(){montrer(k)});visMini.appendChild(m)});
    var seul=cur.p.length<2;
    $$('.vis__f').forEach(function(b){b.style.display=seul?'none':''});visMini.style.display=seul?'none':'';
    vis.hidden=false;document.body.classList.add('tiroir-ouvert');montrer(debut||0);$('.vis__x').focus();
  }
  function fermerAlbum(){vis.hidden=true;document.body.classList.remove('tiroir-ouvert');if(dernier)dernier.focus()}
  $$('[data-album]').forEach(function(b){b.addEventListener('click',function(){ouvrirAlbum(b.getAttribute('data-album'),+b.getAttribute('data-i')||0)})});
  $('.vis__x').addEventListener('click',fermerAlbum);
  $('.vis__f--g').addEventListener('click',function(){montrer(pos-1)});
  $('.vis__f--d').addEventListener('click',function(){montrer(pos+1)});
  vis.addEventListener('click',function(e){if(e.target===vis)fermerAlbum()});

  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&!vis.hidden)fermerAlbum();
    if(!vis.hidden&&cur&&cur.p.length>1){if(e.key==='ArrowLeft')montrer(pos-1);if(e.key==='ArrowRight')montrer(pos+1)}
  });

  /* ---------- nombre de photos : toujours celui de l'album ouvert ---------- */
  function pastilles(){
    $$('[data-album]').forEach(function(b){
      var v=$('.voir',b),al=ALBUMS[b.getAttribute('data-album')];
      if(!v||!al||b.hasAttribute('data-i'))return;
      var n=al.p.length,ico=v.querySelector('svg');
      v.textContent='';if(ico)v.appendChild(ico);v.appendChild(document.createTextNode(n+(n>1?' photos':' photo')));
    });
  }
  pastilles();
  document.addEventListener('langue',function(){
    pastilles();
    if(!vis.hidden&&cur){visTitre.textContent=L.T(cur.t);montrer(pos)}
    $$('.chcar__points button').forEach(function(b,k){var s=$$('.chcar__slide')[k];b.setAttribute('aria-label',L.T('Aller à '+s.querySelector('.chcar__nom').textContent))});
  });

  /* ---------- formulaire de questions (mail à Arlette) ---------- */
  $('#question').addEventListener('submit',function(e){
    e.preventDefault();var f=e.target,v=function(n){return f.elements[n].value.trim()};
    if(!v('nom')||!v('mail')||!v('message')){f.elements[!v('nom')?'nom':!v('mail')?'mail':'message'].focus();return}
    window.location.href='mailto:arlette-nurit@hotmail.fr?subject='+encodeURIComponent('Question avant réservation')+'&body='+encodeURIComponent('Nom : '+v('nom')+'\nCourriel : '+v('mail')+(v('tel')?'\nTéléphone : '+v('tel'):'')+'\n\n'+v('message'));
    $('#ok').style.display='block';
  });
})();

/* Frise des marchés : un point par jour et un trait ondulé qui se dessine au défilement */
(function(){
  var ch=document.getElementById('marches-chemin');if(!ch)return;
  var svg=ch.querySelector('svg'),fond=ch.querySelector('.marches__fond'),av=ch.querySelector('.marches__avance');
  var items=[].slice.call(ch.querySelectorAll('li')),pts=items.map(function(li){return li.querySelector('.marches__pt')});
  var reduit=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var len=0,ys=[],attente=false;
  var PLACES=[0.30,0.63,0.38,0.70,0.33,0.66,0.40],COTE=['g','d','g','d','g','d','g'];
  function construire(){
    var W=ch.clientWidth,mob=window.innerWidth<=700,xs=[],ptsXY=[];ys=[];
    ch.classList.toggle('marches__chemin--libre',!mob);
    if(mob){
      ch.style.height='';
      items.forEach(function(li,i){li.style.cssText='';li.classList.remove('marches__li--g');xs[i]=i%2?30:14;ys[i]=li.offsetTop+16;pts[i].style.left=xs[i]+'px';pts[i].style.top=ys[i]+'px'});
    }else{
      var lw=Math.min(300,W*0.3),fin=0,prec=-110,bord={g:-24,d:-24};
      items.forEach(function(li,i){
        var g=COTE[i]==='g',x=W*PLACES[i];
        x=g?Math.max(x,lw+30):Math.min(x,W-lw-30);xs[i]=x;
        li.classList.toggle('marches__li--g',g);li.style.width=lw+'px';li.style.left=(g?x-30-lw:x+30)+'px';
        pts[i].style.left=(g?lw+30:-30)+'px';pts[i].style.top='16px';
      });
      items.forEach(function(li,i){
        var h=li.offsetHeight,top=Math.max(prec+110,bord[COTE[i]]+24);
        li.style.top=top+'px';ys[i]=top+16;prec=top;bord[COTE[i]]=top+h;fin=Math.max(fin,top+h);
      });
      ch.style.height=fin+'px';
    }
    var H=ch.clientHeight;
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    var P=items.map(function(li,i){return [xs[i],ys[i]]});
    var d='M'+P[0][0]+' 0 L'+P[0][0]+' '+P[0][1];
    for(var i=1;i<P.length;i++){
      var p0=P[i-1],p1=P[i],pm=P[i-2]||[p0[0],p0[1]-40],pp=P[i+1]||[p1[0],p1[1]+40];
      d+=' C'+(p0[0]+(p1[0]-pm[0])/6)+' '+(p0[1]+(p1[1]-pm[1])/6)+' '+(p1[0]-(pp[0]-p0[0])/6)+' '+(p1[1]-(pp[1]-p0[1])/6)+' '+p1[0]+' '+p1[1];
    }
    var u=P[P.length-1];d+=' L'+u[0]+' '+Math.max(H,u[1]+1);
    fond.setAttribute('d',d);av.setAttribute('d',d);
    len=av.getTotalLength();av.style.strokeDasharray=len+' '+len;
    maj();
  }
  function longueurA(y){
    var a=0,b=len;
    for(var k=0;k<20;k++){var c=(a+b)/2;if(av.getPointAtLength(c).y<y)a=c;else b=c}
    return b;
  }
  function maj(){
    attente=false;
    if(!len)return;
    var r=ch.getBoundingClientRect(),p=reduit?r.height:Math.max(0,Math.min(r.height,window.innerHeight*0.62-r.top));
    av.style.strokeDashoffset=len-(p>=r.height?len:longueurA(p));
    items.forEach(function(li,i){var on=ys[i]<=p+6;li.classList.toggle('est-actif',on);pts[i].classList.toggle('est-actif',on)});
  }
  function demander(){if(!attente){attente=true;window.requestAnimationFrame(maj)}}
  window.addEventListener('scroll',demander,{passive:true});
  window.addEventListener('resize',construire);
  window.addEventListener('load',construire);
  window.addEventListener('langue',function(){window.setTimeout(construire,60)});
  if(window.ResizeObserver)new ResizeObserver(construire).observe(ch);
  construire();
})();

/* Version mobile : défilements continus, carrousels, galerie repliable, zoom bloqué */
(function(){
  var mob=window.matchMedia('(max-width:700px)');
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* aucun zoom au pincement ni au double toucher */
  ['gesturestart','gesturechange','gestureend'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
  document.addEventListener('touchmove',function(e){if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});

  /* défilement continu de droite à gauche : on double le contenu pour que la boucle soit sans coupure */
  var CIBLES=['.points','.puces','.avis__plateformes'];
  function cloner(el){
    var piste=$('.defile__piste',el);if(!piste)return;
    $$('[data-clone]',piste).forEach(function(c){c.remove()});
    $$(':scope > *',piste).forEach(function(c){
      var k=c.cloneNode(true);k.setAttribute('aria-hidden','true');k.setAttribute('data-clone','');
      $$('a,button',k).concat(k.matches('a,button')?[k]:[]).forEach(function(x){x.setAttribute('tabindex','-1')});
      piste.appendChild(k);
    });
  }
  function defiler(el){
    if(el.classList.contains('defile'))return;
    var piste=document.createElement('div');piste.className='defile__piste';
    while(el.firstChild)piste.appendChild(el.firstChild);
    el.appendChild(piste);el.classList.add('defile');cloner(el);
  }
  function figer(el){
    if(!el.classList.contains('defile'))return;
    var piste=$('.defile__piste',el);
    $$('[data-clone]',piste).forEach(function(c){c.remove()});
    while(piste.firstChild)el.insertBefore(piste.firstChild,piste);
    piste.remove();el.classList.remove('defile');
  }
  function majDefile(){CIBLES.forEach(function(s){var el=$(s);if(!el)return;if(mob.matches)defiler(el);else figer(el)})}
  majDefile();
  if(mob.addEventListener)mob.addEventListener('change',majDefile);
  document.addEventListener('langue',function(){if(mob.matches)CIBLES.forEach(function(s){var el=$(s);if(el)cloner(el)})});

  /* avis : sur mobile les cartes ne mènent nulle part (on retire les liens, on les remet sur ordinateur) */
  function liensAvis(){
    $$('.avis__grille a.avis-carte, .avis-defile a').forEach(function(a){
      if(mob.matches){
        if(a.hasAttribute('href')){
          ['href','target','rel','aria-label'].forEach(function(n){if(a.hasAttribute(n)){a.setAttribute('data-'+n,a.getAttribute(n));a.removeAttribute(n)}});
        }
      }else if(a.hasAttribute('data-href')){
        ['href','target','rel','aria-label'].forEach(function(n){if(a.hasAttribute('data-'+n)){a.setAttribute(n,a.getAttribute('data-'+n));a.removeAttribute('data-'+n)}});
      }
    });
  }
  liensAvis();
  if(mob.addEventListener)mob.addEventListener('change',liensAvis);

  /* carrousels à flèches : on retient le numéro de la case et on saute directement dessus, sans animation */
  function carrousel(piste,g,d){
    if(!piste||!g||!d)return;
    var i=0;
    function n(){return piste.children.length}
    function aller(k){i=(k+n())%n();piste.scrollLeft=i*piste.clientWidth}
    g.addEventListener('click',function(){if(mob.matches)aller(i-1)});
    d.addEventListener('click',function(){if(mob.matches)aller(i+1)});
    window.addEventListener('resize',function(){if(mob.matches)piste.scrollLeft=i*piste.clientWidth});
  }
  carrousel($('#cases-communs'),$('#cases-g'),$('#cases-d'));
  carrousel($('#act-piste'),$('#act-car .car-fl--g'),$('#act-car .car-fl--d'));
  carrousel($('#avis-piste'),$('#avis-car .car-fl--g'),$('#avis-car .car-fl--d'));

  /* galerie : quatre lignes, puis Voir plus / Voir moins */
  var gal=$('#galerie-grille'),bp=$('#galerie-plus');
  if(gal&&bp){
    bp.addEventListener('click',function(){
      var rep=gal.classList.toggle('galerie--replie');
      bp.setAttribute('aria-expanded',rep?'false':'true');
      $('.g-plus',bp).hidden=!rep;$('.g-moins',bp).hidden=rep;
      if(rep){var y=gal.getBoundingClientRect().top+window.scrollY-90;window.scrollTo({top:y,behavior:'smooth'})}
    });
  }
})();
