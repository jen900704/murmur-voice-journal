// Las palabras de la carta de cinco palabras, en español. Cada motivo tiene cuatro nombres
// (amanecer, día, atardecer y noche), cuatro frases, cuatro lecturas y cinco pasos pequeños.
// Las reglas (tests/oracle.test.mjs lee cada frase): nada de predicciones, diagnósticos,
// rangos ni ánimo vacío; primero se reconoce el peso y luego se propone un gesto de diez
// minutos como mucho, seguro para cualquiera. `a` nombra el motivo en la frase que dice qué
// palabra se volvió dibujo.
export default {
  echo: ['Tu palabra {w} se volvió {m} en esta carta.', 'Esta carta dibujó tu {w} como {m}.', 'El dibujo del centro, {m}, nació de tu palabra {w}.'],
  echoNew: '{w} es una palabra que aún no conozco, así que esta vez se volvió {m}.',
  motifs: {
    moon: {
      a: 'una luna creciente',
      n: ['Luna del alba', 'Luna de día', 'Luna del atardecer', 'Luna de noche', 'Luna en la ventana', 'Luna sobre el monte', 'Luna sobre el agua'],
      l: ['La luna no está llena cada noche, y cada noche está ahí.', 'La luz no tiene que ser fuerte, solo bastar para verte.', 'La parte que falta no se ha ido, solo está a oscuras por ahora.', 'Crecer despacio y menguar despacio, las dos cosas son avanzar.'],
      r: [
        'Quizá sueles mostrar a los demás tu lado más entero y guardarte el cansancio. Cuando solo asoma un hilo de luna, sigue siendo la luna entera. Hoy no hace falta mostrarlo todo.',
        'Hay cosas que llevas dentro desde hace mucho sin contarlas. Cargarlas en silencio pide bastante fuerza. Ir despacio no es quedarse atrás, es caminar firme a tu propio paso.',
        'Puede que últimamente haya días en que sientes que no hiciste suficiente. Los días con avance y los días sin él forman parte del mismo camino. Mira lo que ya has andado antes de elegir el siguiente paso.',
        'Tal vez solo de noche tienes tiempo para pensar en lo tuyo. Lo que no hubo sitio para sentir de día aparece más tarde, y es natural. No hace falta ordenarlo todavía; déjalo estar ahí.',
      ],
      s: ['Esta noche busca una ventana y mira el cielo un minuto. No hace falta encontrar la luna.', 'Baja un punto el brillo de la pantalla y deja descansar los ojos.', 'Escribe una cosa sin terminar que puede esperar a mañana.', 'Antes de dormir, apaga la luz grande y siéntate tres minutos junto a una lámpara pequeña.', 'Cubre los ojos con las palmas, con suavidad, y cuenta despacio hasta diez.'],
    },
    boat: {
      a: 'una barca',
      n: ['Barca en la bruma', 'Barquita en el agua', 'Barca al atardecer', 'Barca en la noche', 'Barca en la orilla'],
      l: ['Aunque los remos descansen, el agua te sigue sosteniendo.', 'Desde una barca lenta se ve bien la orilla.', 'Cuando no sabes hacia dónde, quedarte en el agua también vale.', 'En los días de poco viento, la barca tiene su manera de ir.'],
      r: [
        'Sueles avanzar remando con tu propia fuerza, y parar te inquieta. Descansar no es perder el control. No hace falta empujar a cada momento para seguir a salvo donde estás. Déjate flotar un poco.',
        'Puede que últimamente tengas muchos rumbos que atender y no quieras soltar ninguno. Una barca solo puede ir hacia un lado cada vez, y eso no es cuestión de capacidad. Elige solo el tramo de hoy.',
        'Quizá estás en medio de algo sin orilla a la vista, lejos de los dos extremos. El medio es la parte más dura y no significa que te equivocaste. Recuerda de dónde saliste: ese tramo lo remaste tú.',
        'A veces subes a tu barca el equipaje de otras personas. Llevarlo es tu cariño, y que la barca vaya hundida también es verdad. Hoy puedes mirar qué bulto no te toca cargar.',
      ],
      s: ['Llena un recipiente con agua tibia y deja las manos dentro medio minuto.', 'Apóyate en el respaldo de una silla y deja caer un poco los hombros.', 'Dibuja una línea en un papel como si fuera el agua y escribe lo que más quieres soltar.', 'Bebe un vaso de agua despacio y luego pasa a lo siguiente.', 'Escribe la única cosa que cuidar hoy y deja lo demás en la orilla.'],
    },
    window: {
      a: 'una ventana',
      n: ['Ventana al alba', 'Ventana entreabierta', 'Ventana al atardecer', 'Ventana encendida'],
      l: ['Deja una rendija y el aire encuentra solo su camino.', 'La ventana no tiene que abrirse del todo; un poco de aire basta.', 'Mirar hacia fuera desde dentro también es una forma de salir.', 'Con el cristal limpio o no, la luz entra igual.'],
      r: [
        'Sentir que nada avanza suele venir de querer abrir todas las puertas y ventanas a la vez. Con aflojar una sola cosa, el aire nuevo ya tiene por dónde entrar. No tiene que ser todo de golpe.',
        'Quizá llevas un tiempo en tu cuarto dándole vueltas a las cosas. Quedarse dentro no es huir; a veces solo hace falta un lugar tranquilo. Cuando quieras aire, basta una rendija.',
        'Te fijas mucho en lo que necesitan los demás y pocas veces miras el paisaje de tu lado. Hoy está bien traer la mirada de vuelta un rato. Lo de fuera puede esperar.',
        'Cuando una misma cosa da muchas vueltas en la cabeza, parece que hay paredes por todos lados. Desde otro sitio suele verse una ventana que no habías notado. Con mirar basta; no hace falta salir todavía.',
      ],
      s: ['Ve a una ventana, ábrela un poco y respira tres veces más despacio.', 'Mira por la ventana diez segundos y nombra tres cosas que ves.', 'Devuelve a su sitio una cosa pequeña de la ventana o de la mesa.', 'Abre las cortinas y deja entrar la luz un minuto.', 'Ponte lo más cerca que puedas de una ventana y escucha los sonidos de fuera.'],
    },
    key: {
      a: 'una llave',
      n: ['Llave del amanecer', 'Llave sobre la mesa', 'Llave del atardecer', 'Llave en la noche', 'Llave de vuelta a casa', 'Llave bajo el alero'],
      l: ['Lo que buscaste tanto a veces va contigo en silencio.', 'No todas las puertas tienen que abrirse hoy.', 'La llave es pequeña, y llevarla en el bolsillo ya cuenta como preparación.', 'Saber dónde está la puerta ya es medio camino.'],
      r: [
        'Dudar ante una elección nueva quiere decir que te importa. Los rodeos que diste y las pequeñas cosas que aprendiste siguen contigo. Basta con elegir el rumbo que te da un poco más de calma.',
        'Quizá has sentido que aún falta algo para tener permiso de empezar. Muchas veces lo que ya tienes en las manos alcanza para el primer paso. Lo demás se recoge por el camino.',
        'Hay respuestas que ya intuyes y que aún no te sale decir en voz alta. No hay prisa; entre saber y decir siempre hay un trecho. Puedes recorrerlo a tu ritmo.',
        'Has guardado cosas de mucha gente y recuerdas lo que les gusta y lo que les cuesta. Ese cuidado también puede volverse hacia ti. Pregúntate qué necesitas más ahora mismo.',
      ],
      s: ['Escribe una cosa pequeña de esta semana que salió bastante bien.', 'Deja las llaves o la cartera en su sitio de siempre y ordena ese rincón.', 'Escribe una pregunta que llevas mucho tiempo contigo. No hace falta responderla.', 'Busca en tu bolso una cosa que nunca usas y sácala.', 'Deja junto a la puerta una cosa que necesitas para mañana.'],
    },
    bird: {
      a: 'un pajarito',
      n: ['Pájaro madrugador', 'Pájaro en la rama', 'Pájaro del atardecer', 'Pájaro dormido'],
      l: ['Los pájaros no vuelan siempre; también se posan mucho.', 'Un canto bajito también lo oye alguien.', 'Posarse en esta rama no significa no volver a volar.', 'Las alas plegadas son la forma que tiene el descanso.'],
      r: [
        'Quizá sientes que hay que estar haciendo algo para ser útil. Pararse a mirar y a escuchar siempre ha sido parte de vivir. Por detenerte aquí no le debes una explicación a nadie.',
        'Hay cosas que quieres decir y que esperan el momento adecuado. Decirlas primero bajito, para ti, ya es un comienzo. No tienen que salir enteras.',
        'Sueles notar detalles que otros no ven: un tono de voz, un gesto. Esa sensibilidad a veces te cansa y también te hace atento. Cuando no puedas más, préstate el oído a ti primero.',
        'Puede que hayas cambiado de entorno o de ritmo y aún te estés adaptando. Quien se posa en una rama nueva necesita un momento para afirmarse, y es lo normal. Date unos días más.',
      ],
      s: ['Quédate en silencio un minuto y cuenta cuántos sonidos oyes.', 'Tararea un trozo de una canción que te gusta. No importa desafinar.', 'Manda un saludo corto a alguien que te venga a la mente, o déjalo en borradores.', 'Sal a la puerta o al balcón y mira el cielo medio minuto.', 'Estira los brazos hacia arriba y bájalos despacio.'],
    },
    lantern: {
      a: 'un farol',
      n: ['Farol aún encendido', 'Farol de día', 'Farol recién encendido', 'Farol en la noche', 'Farol bajo el alero'],
      l: ['No hace falta alumbrar todo el camino; basta con ver el paso siguiente.', 'Una luz pequeña alcanza para que una persona se siente.', 'El farol no apura a nadie; solo sigue encendido.', 'Empieza por donde llega la luz.'],
      r: [
        'Últimamente has repasado por dentro muchas cosas que aún no han pasado, y eso cansa. Mientras la niebla sigue, detenerse no es retroceder; es dejar que los ojos se acostumbren. Tienes más sentido del rumbo de lo que crees.',
        'Muchas veces eres quien deja una luz encendida para otros. Quien espera sin dormir también necesita que alguien le pregunte por su cansancio. Hoy puedes hacerte esa pregunta primero a ti.',
        'Cuando hay mucho que hacer, dan ganas de verlo todo de una vez. El trocito que se ve con claridad basta para decidir el paso siguiente. Lo demás puede esperar a que estés más cerca.',
        'Hay preocupaciones que suenan más fuerte de noche y que de día suelen ser más pequeñas. No hace falta discutir con ellas ahora; déjalas a un lado. Ya has atravesado muchas noches como esta.',
      ],
      s: ['Antes de dormir, apaga la luz grande y siéntate tres minutos con una lámpara pequeña.', 'Despeja el trocito de mesa que más usas.', 'Escribe la primera cosa pequeña de mañana. Solo una.', 'Deja el teléfono fuera del alcance de la mano, solo diez minutos.', 'Mira un punto de luz fijo y respira despacio cinco veces.'],
    },
    sprout: {
      a: 'un brote',
      n: ['Brote del alba', 'Brote al sol', 'Brote del atardecer', 'Brote en la noche', 'Brote entre piedras'],
      l: ['Hasta en suelo duro consiguen crecer las cosas blandas.', 'Lo que crece despacio suele echar raíces hondas.', 'No crecer hoy también es seguir con vida.', 'Hasta una hoja pequeña puede recibir la luz.'],
      r: [
        'Puede que estos días hayan traído normas y obligaciones que apenas dejan respirar, y aun así las ganas de vivir bien han seguido contigo. Los días que parecen iguales van sumando, poco a poco.',
        'Quizá sientes que empezaste más tarde que otros. Cada planta brota a su tiempo, y al comparar es fácil olvidarlo. Tu propia estación está bien.',
        'Hay cambios tan pequeños que ni se notan, como dormir un poco más que la semana pasada. Lo pequeño cuenta. Fijarte en ello es una forma de cuidarte.',
        'Te pides mucho y casi nunca te paras a mirar cuando lo logras. Lo que ya ha crecido merece una mirada atrás. No un elogio, solo verlo.',
      ],
      s: ['Sal, busca una planta pequeña junto al camino y mírala diez segundos.', 'Riega una planta, o sírvete un vaso de agua.', 'Escribe una cosa que es un poco más fácil que el mes pasado.', 'Pon una mano en el pecho y siente cómo sube y baja tres veces.', 'Ponte donde haya luz y deja que te dé en las manos un minuto.'],
    },
    bridge: {
      a: 'un puente',
      n: ['Puente en la bruma', 'Puente sobre el río', 'Puente al atardecer', 'Puente bajo la luna'],
      l: ['El puente no es la meta; solo te deja cruzar.', 'Mirar atrás desde la mitad también es avanzar.', 'Cuando no puedes soltar ninguna orilla, quédate un rato en el puente.', 'Camina despacio; el puente sigue en su sitio.'],
      r: [
        'Quizá estás entre dos cosas, sin tener clara ninguna. Quedarse un rato en medio está permitido; no hay que elegir con prisa. Mira bien primero cómo son las dos orillas.',
        'Muchas veces eres quien une a las personas, quien lleva recados y suaviza las cosas. Quien hace eso también se cansa. Hoy puedes ser alguien que simplemente cruza.',
        'Entre quien eras y quien eres ahora has cruzado bastantes puentes. Los lugares que entonces parecían imposibles acabaron teniendo paso. Esa experiencia es tuya.',
        'Puede que lo que quieres decirle a alguien esté atascado en cómo empezar. No hay que construir el puente entero de una vez; pon una tabla, como un saludo sencillo.',
      ],
      s: ['Piensa en alguien que te da calma y agradécele por dentro una cosa pequeña.', 'Escribe una tarea grande en tres pasos pequeños y mira solo el primero.', 'Camina despacio de un lado al otro de la habitación y cuenta los pasos.', 'Escribe una frase que aún no le has dicho a alguien, solo para ti.', 'Gira cada hombro tres veces y luego sacude las manos.'],
    },
    stairs: {
      a: 'una escalera',
      n: ['Escalera del alba', 'Escalera al sol', 'Escalera del atardecer', 'Escalera con luna'],
      l: ['Un peldaño cada vez; no hace falta ver el final.', 'Un peldaño más bajo se sube mejor.', 'Sentarse en la escalera a descansar también es estar en camino.', 'Solo al mirar atrás se ve cuánto has subido.'],
      r: [
        'Cuando la meta queda lejos, parece que no te has movido nada. Cada cosa pequeña que haces en un día es un peldaño. Hoy basta con mirar el que tienes bajo los pies.',
        'Quizá sueles cargar mucho a la vez pensando que con aguantar un poco pasa. Partir las cosas en trozos más pequeños no es pereza; es la manera de durar. El siguiente peldaño puede ser aún más bajo.',
        'Puede que lleves un tiempo en el mismo peldaño. Mientras no te mueves, las piernas recuperan fuerza. Cuando te apetezca moverte, un paso muy pequeño es buen comienzo.',
        'Te importa mucho si vas lo bastante rápido. Ir con paso firme e ir deprisa son dos maneras de caminar que valen lo mismo. Ve con la fuerza que tienes hoy.',
      ],
      s: ['Toma lo que más quieres hacer hoy y pártelo otra vez por la mitad.', 'Sube unos pocos escalones despacio, o da diez pasos en el sitio.', 'Escribe una cosa pequeña que ya terminaste hoy y márcala.', 'Pon un temporizador de cinco minutos y haz solo el comienzo de una cosa.', 'Siéntate, apoya bien los dos pies en el suelo y cuenta tres respiraciones.'],
    },
    teacup: {
      a: 'una taza de té',
      n: ['Té de la mañana', 'Té de la tarde', 'Té del atardecer', 'Té antes de dormir', 'Té bajo el alero', 'Té junto a la ventana'],
      l: ['Cuando llueve fuera, primero ponte a cubierto.', 'El té necesita un momento para no quemar, y muchas cosas también.', 'Con las dos manos en algo tibio, la mente también va más despacio.', 'Termina esta taza y luego piensa en lo siguiente.'],
      r: [
        'Algunos sentimientos no piden entenderse ni resolverse enseguida. Como un chaparrón de tarde, solo necesitan tiempo para terminar de caer. Te has esforzado mucho por seguir el ritmo de quienes te rodean; guardarte la fuerza de hoy está bien.',
        'Quizá hace mucho que no haces una sola cosa, y hasta al beber agua piensas en otra. Hacer una cosa cada vez no es perder el tiempo. Regálate lo que dura una taza de té.',
        'Sabes atender a los demás y recuerdas qué le gusta a cada quien. Cuando te toca a ti, sueles conformarte con cualquier cosa. Hoy trátate una vez con el esmero que le pones a una visita.',
        'Con cansancio, la gente suele hablarse con dureza. Con el tono que usas con una amiga, lo mismo suena distinto. Empieza por decirte que ha sido difícil.',
      ],
      s: ['Prepara una bebida tibia, sostenla con las dos manos, siente el calor y da el primer sorbo.', 'Bebe medio vaso de agua despacio, sin mirar el teléfono.', 'Lava tu taza de siempre y déjala en su sitio.', 'Huele algo aromático que tengas cerca, como té, fruta o jabón.', 'Siéntate cinco minutos sin hacer nada.'],
    },
    kite: {
      a: 'una cometa',
      n: ['Cometa del alba', 'Cometa de día claro', 'Cometa del ocaso', 'Cometa entre estrellas'],
      l: ['Con el hilo en la mano, vuele alto o bajo, puede volver.', 'Suelta un poco de hilo cuando hay viento y guárdalo cuando no.', 'La cometa no tiene que volar la más alta; en el aire ya es bonita.', 'Mirar hacia donde quieres ir ya es un buen comienzo.'],
      r: [
        'Puede que haya algo que quieres hacer y que sigue sin tocar. No hace falta decidir todavía; saber lo que quieres ya importa. Puedes empezar por escribirlo.',
        'Sueles ocuparte de mantenerte firme y pocas veces te permites ilusionarte. La ilusión y tener los pies en el suelo pueden ir juntas, como la cometa y el hilo en tu mano. Está bien dejarte imaginar un poco.',
        'Quizá últimamente hay algo que no depende de ti, como la dirección del viento. El viento no es tuyo, pero la tensión del hilo sí. Busca la parte pequeña que puedes mover.',
        'Hace mucho que no haces algo solo porque es divertido, sin querer mejorar y sin hacerlo por nadie. Ese tiempo no sobra; da fuerzas para volver a todo lo demás.',
      ],
      s: ['Escribe una cosa pequeña que te gustaría probar este mes.', 'Mira el cielo medio minuto y fíjate hacia dónde van las nubes.', 'Dobla algo pequeño con papel. No tiene que quedar bien.', 'Abre la ventana un momento y siente el viento de hoy.', 'Elige una canción ligera y escúchala hasta el final.'],
    },
    umbrella: {
      a: 'un paraguas',
      n: ['Paraguas del alba', 'Paraguas bajo la lluvia', 'Paraguas del atardecer', 'Paraguas en la noche', 'Paraguas bajo el alero'],
      l: ['El paraguas no para toda la lluvia, pero alcanza para un tramo.', 'En los días de lluvia, lo justo es caminar más despacio.', 'Mojarse un poco no importa; en casa te secas.', 'Alguien te sostuvo un paraguas una vez; sostente uno a ti.'],
      r: [
        'Puede que últimamente hayan caído varias cosas a la vez, más de las que puedes atajar. No hace falta recoger cada gota. Cuida el trocito seco bajo el paraguas y deja lo demás para cuando amaine.',
        'Quizá no te sale fácil pedir ayuda y te parece más rápido hacerlo tú. Dejar que alguien te sostenga el paraguas de vez en cuando no te hace menos capaz. Basta con pensar en una persona a quien preguntar.',
        'Con el ánimo bajo, la gente suele culparse por no haberse recuperado ya. Mientras sigue lloviendo, las cosas simplemente están mojadas. No hace falta despejar con prisa.',
        'Has resguardado de la lluvia a mucha gente y no dijiste nada cuando te empapaste. Cuidar a otros y cuidarte a ti no es una cosa o la otra. Hoy fíjate primero en dónde te has mojado.',
      ],
      s: ['Piensa en alguien que te ayudó una vez y escribe su nombre.', 'Lávate las manos con agua tibia y sécalas despacio.', 'Ponte una chaqueta o una manta y entra un poco en calor.', 'Escribe una preocupación, dobla el papel y guárdalo en un cajón.', 'Escucha cinco minutos de lluvia o de agua grabada, sin hacer nada más.'],
    },
    door: {
      a: 'una puerta',
      n: ['Puerta del amanecer', 'Puerta entornada', 'Puerta de casa', 'Puerta con luz'],
      l: ['Una puerta abierta un poquito también está abierta.', 'Los días que prefieres no salir, la puerta cerrada también está bien.', 'Antes de entrar puedes quedarte un rato en el umbral.', 'Algunas puertas están ahí para que puedas volver.'],
      r: [
        'Quizá estás pensando si empezar algo nuevo. El tiempo de dudar en la puerta no se pierde; es prepararse. Puedes asomarte primero sin entrar.',
        'Sueles dejar la puerta abierta para los demás y pocas veces tienes un lugar donde nadie te interrumpa. Cerrar la puerta para descansar no es frialdad. Es la manera de poder volver.',
        'Algunas cosas terminaron y una parte de ti aún no ha salido del todo. No hace falta cerrar la puerta con prisa ni quedarse en el umbral. Mira atrás de vez en cuando y avanza despacio.',
        'Solo al llegar a un sitio donde aflojar se nota cuánto tiempo se ha estado en tensión. Has aguantado bastante. Hoy, al entrar, deja primero lo que llevas en los hombros.',
      ],
      s: ['Escribe una cosa pequeña que te gustaría encontrar detrás de la puerta.', 'Camina hasta tu puerta, quédate ahí, respira hondo una vez y vuelve.', 'Ordena los zapatos o las cosas que hay junto a la puerta.', 'Al entrar en una habitación, siéntate un minuto antes de hacer otra cosa.', 'Escribe un lugar donde te relajas y un detalle de ese lugar.'],
    },
    mountain: {
      a: 'una montaña',
      n: ['Montaña al alba', 'Montaña a lo lejos', 'Montaña del ocaso', 'Montaña de noche'],
      l: ['Una montaña que no se mueve también es compañía.', 'Quien camina despacio ve más montaña.', 'Deja lo lejano para luego y mira las piedras junto a tus pies.', 'Cuando llega la niebla, la montaña sigue donde estaba.'],
      r: [
        'Hay una parte de ti muy firme, y sigue ahí aunque últimamente todo se haya movido mucho. Que no la veas clara no quiere decir que se haya ido. Cuando la niebla afloje, puedes volver a mirarla.',
        'Quizá lo que tienes delante es grande como una montaña y no sabes por dónde empezar. Toda montaña se sube desde el pie, y el primer paso suele ser pequeño. Hoy basta con encontrar el pie.',
        'Puede que sea tu costumbre ser el apoyo de otras personas y casi nunca digas que también te cansas. La gente firme necesita sentarse a veces. Eso no es flojear; es mantenimiento.',
        'Después de caminar mucho sin llegar, es fácil dudar de lo que elegiste. Mira el camino por el que viniste: estás lejos de donde empezaste. Este camino lo anduviste paso a paso.',
      ],
      s: ['Apoya bien los dos pies y siente dónde tocan el suelo las plantas.', 'Mira algo lejano diez segundos y luego vuelve a lo cercano.', 'Escribe tres cosas pequeñas que siguen igual y te dan calma.', 'Quédate un minuto de pie con la espalda en la pared y deja que te sostenga.', 'Busca una piedra pequeña o algo firme y siéntelo en la mano.'],
    },
    river: {
      a: 'un río',
      n: ['Río del alba', 'Río que serpentea', 'Río del atardecer', 'Río con luna', 'Río al pie del monte'],
      l: ['El río encuentra una piedra, la rodea y sigue.', 'Donde el agua va más lenta, va más clara.', 'No hace falta empujar; el río conoce su camino.', 'El agua de hoy no es la de ayer, y es el mismo río.'],
      r: [
        'Llevas mucho tiempo chocando de frente con algunas cosas, y te ha agotado. Rodear no es rendirse; es otra manera de ir. Puedes preguntarte por qué lado cuesta menos.',
        'Quizá sientes que ya no eres del todo quien eras. Las personas cambian sin parar, como el agua de un río. Aunque hayas cambiado, sigues siendo tú.',
        'Cuando se acumula mucho por dentro, ahoga, como agua represada. Con dejar salir un poco basta: unas palabras escritas, o una frase a alguien de confianza. No hay que vaciarlo todo de una vez.',
        'Sueles ir al paso de los demás y pocas veces te preguntas a qué velocidad quieres ir. Más lento o más rápido, las dos cosas valen; es tu río. Hoy ve a tu propio ritmo.',
      ],
      s: ['Lávate la cara y fíjate en la temperatura del agua.', 'Escribe tres líneas de lo que se te ocurra y no las releas.', 'Escucha el sonido del agua, o abre el grifo y escucha diez segundos.', 'Camina despacio cinco minutos sin ir a ningún sitio.', 'Di en voz alta, para ti, una cosa en la que te has atascado.'],
    },
    cat: {
      a: 'un gato',
      n: ['Gato de la mañana', 'Gato al sol', 'Gato del atardecer', 'Gato bajo la luna', 'Gato bajo el alero', 'Gato en la ventana', 'Gato en el escalón'],
      l: ['El gato duerme cuando quiere y no le debe disculpas a nadie.', 'Si encuentras un trozo de sol, quédate un rato.', 'Cuando prefieres estar a solas, apartarte también vale.', 'Sentarse en silencio también es hacer algo.'],
      r: [
        'Quizá hace mucho que no descansas sin dar una razón; al parar sientes que hay que hacer algo. El descanso no hay que ganárselo antes. El cansancio de ahora ya es motivo suficiente.',
        'Te importa que los demás estén cómodos y sueles ceder tu sitio primero. Elegir de vez en cuando el rincón que te gusta no es egoísmo. Tú también necesitas que te cuiden.',
        'A veces solo quieres estar a solas un rato, y no es que no quieras a la gente. Acercarte cuando quieres y quedarte en silencio cuando quieres es lo normal. No hace falta pedir perdón.',
        'Las comodidades pequeñas suelen tratarse como poca cosa: una manta suave, una taza que se acomoda a la mano. Han sostenido muchísimos días. Hoy fíjate en una cosa pequeña que te da comodidad.',
      ],
      s: ['Busca una postura cómoda, en una silla o en la cama, y quédate tres minutos.', 'Estira despacio los brazos y la espalda, como al despertar.', 'Toca algo suave que tengas cerca, como una manta o una manga.', 'Busca un sitio con luz y ve a sentarte ahí.', 'Mira un vídeo corto de un animal, o recuerda uno que te pareció tierno.'],
    },
  },
};
