// Historias de los vecinos: tres capítulos cada uno. Salen cuando te han cogido cariño (a = cariño mínimo).
// Efectos: a cariño, rep reputación, conf confianza de pago, da [producto, cantidad] que regalas,
// trae [producto, cantidad] que te regalan, abona parte de su deuda. r = lo que queda en su recuerdo.
const HISTORIAS = {
  milagros: {
    carino: '«¡Mi gente linda! Tú sabes a lo que vengo».', premio: 'Trae a una vecina más cada día.',
    cap: [
      { a: 38, t: '«Mi difunto Fello tuvo un colmado en esta misma esquina. Cuando te veo en ese mostrador, me acuerdo de él».', r: 'Te contó que su esposo tuvo un colmado en la esquina.',
        op: [{ t: 'Cuénteme de Fello', d: '«Fiaba demasiado, pero nadie lo olvidó. Gracias por preguntar».', a: 8 }, { t: 'Ojalá yo dure tanto', d: '«Si tratas bien a la gente, vas a durar».', a: 5, rep: 1 }] },
      { a: 56, t: '«Este domingo rezo por Fello y quiero brindarle café a los vecinos. ¿Tú me ayudas?»', r: 'Le hizo su café a Fello con los vecinos.',
        op: [{ t: 'Le regalo el café', d: '«¡Ay, mi amor! Lo voy a decir delante de todo el mundo».', a: 14, rep: 3, da: ['cafe', 1] }, { t: 'Hoy no puedo', d: '«No te apures, yo resuelvo».', a: 2 }] },
      { a: 76, t: '«Te hice pan de batata, del que le gustaba a Fello. Y encontré la foto de su colmado: es para ti».', r: 'Te regaló la foto del colmado de Fello.',
        op: [{ t: 'La cuelgo aquí mismo', d: '«Ahora sí esta esquina está completa. Le digo a mis amigas que compren aquí».', a: 10, rep: 2, trae: ['pan', 6] }] }
    ]
  },
  ramon: {
    carino: '«¡Llegó tu cliente estrella!»', premio: 'El día de pelota trae a dos fanáticos más.',
    cap: [
      { a: 38, t: '«Yo fui lanzador, ¿tú sabías? Una vez vino un scout a verme… y ese día llovió».', r: 'Fue lanzador. El día del scout llovió.',
        op: [{ t: '¿Y nunca volvió?', d: '«Nunca. Pero ahora le enseño a los muchachos de aquí».', a: 8 }, { t: 'Usted sigue con el brazo duro', d: '«¡Duro no, durísimo!»', a: 7 }] },
      { a: 56, t: '«Mis muchachos juegan hoy en el play y hace un calor… ¿Tú les pones algo de tomar?»', r: 'Sus muchachos jugaron en el play del barrio.',
        op: [{ t: 'Van cuatro aguas', d: '«¡Eso es! En el play van a gritar el nombre de tu colmado».', a: 14, rep: 3, da: ['agua', 4] }, { t: 'Hoy les hago barra', d: '«La barra también cuenta».', a: 4 }] },
      { a: 76, t: '«¡Ganamos el torneo! Y a uno de los míos lo llamaron para practicar. Esta vez no llovió».', r: 'Su equipo ganó el torneo y llamaron a uno de sus muchachos.',
        op: [{ t: '¡Felicidades, maestro!', d: '«Desde hoy los juegos se ven aquí. Yo traigo a la gente».', a: 10, rep: 2 }] }
    ]
  },
  camila: {
    carino: '«¡Hola! Ya casi es como mi casa esto».', premio: 'Sus compañeros pasan cada día.',
    cap: [
      { a: 38, t: '«Tengo examen de matemáticas y no me entran los porcientos. ¿Tú sabes de eso?»', r: 'Le costaban los porcientos.',
        op: [{ t: 'Mira cómo saco la ganancia', d: '«¡Ah! Si cuesta 25 y lo vendes a 35… ya entendí».', a: 10 }, { t: 'Dale suave, tú puedes', d: '«Gracias. Lo voy a intentar otra vez».', a: 6 }] },
      { a: 56, t: '«Salí corriendo y no desayuné. Y el examen es ahora mismo…»', r: 'Llegó al examen con el estómago lleno.',
        op: [{ t: 'Llévate dos panes', d: '«¡Te voy a dedicar la nota!»', a: 14, rep: 2, da: ['pan', 2] }, { t: 'Corre, que llegas', d: '«¡Me voy, me voy!»', a: 3 }] },
      { a: 76, t: '«¡Saqué noventa y ocho! La profe preguntó quién me enseñó y yo dije: en el colmado».', r: 'Sacó 98 en matemáticas.',
        op: [{ t: '¡Esa es mi campeona!', d: '«Mis compañeros quieren venir. Dicen que aquí se aprende».', a: 10, rep: 3 }] }
    ]
  },
  jose: {
    carino: '«Contigo yo quedo bien, eso es palabra».', premio: 'Ahora cumple cuando se le fía.',
    cap: [
      { a: 38, t: '«Yo sé que te debo. El taller donde trabajaba cerró y ando chiripeando. No es que no quiera».', r: 'Perdió el trabajo cuando cerró el taller.',
        op: [{ t: 'Gracias por decírmelo', d: '«Me daba vergüenza. Hoy mismo te doy algo».', a: 10, conf: 5, abona: .1 }, { t: 'Paga de a poquito', d: '«Así sí puedo. De a poquito, pero fijo».', a: 8, conf: 8 }] },
      { a: 54, t: '«¡Conseguí trabajo! Reparo neveras. Déjame revisar la tuya, sin cobrarte».', r: 'Consiguió trabajo reparando neveras.',
        op: [{ t: 'Dale, revísala', d: '«Estaba bien. Y toma, para la libreta».', a: 10, conf: 15, abona: .3 }, { t: 'Primero cobra tu sueldo', d: '«Eso no se me olvida nunca».', a: 14, conf: 18 }] },
      { a: 74, t: '«Vine a bajar esa cuenta. Tú creíste en mí cuando nadie».', r: 'Volvió a ponerse al día contigo.',
        op: [{ t: 'Aquí siempre tienes sitio', d: '«Y el que hable mal de este colmado, que hable conmigo».', a: 10, conf: 25, rep: 2, abona: .5 }] }
    ]
  },
  maritza: {
    carino: '«Ay, qué bueno verte. ¿Cómo va el negocio?»', premio: 'Entretiene la fila: todos esperan con más calma.',
    cap: [
      { a: 38, t: '«Quiero poner mi propio salón, pero me da miedo dejar lo seguro. ¿Tú cómo te atreviste?»', r: 'Soñaba con poner su propio salón.',
        op: [{ t: 'Con miedo y todo', d: '«Eso mismo necesitaba oír».', a: 9 }, { t: 'Lleva bien tus cuentas', d: '«Voy a comprar una libreta como la tuya».', a: 8 }] },
      { a: 56, t: '«¡Ya tengo el local! Mañana lo limpiamos entre todas. ¿Me ayudas con algo?»', r: 'Limpió su local nuevo con las vecinas.',
        op: [{ t: 'Te doy dos jabones', d: '«¡Socia! Tu nombre va en el agradecimiento».', a: 14, rep: 3, da: ['jabon', 2] }, { t: 'Te mando clientas', d: '«¡Con eso me ayudas mucho!»', a: 6 }] },
      { a: 76, t: '«Abrí el salón y está lleno. Te traje este café, para que brindemos de negocio a negocio».', r: 'Abrió su salón y brindó contigo.',
        op: [{ t: '¡Por las dos esquinas!', d: '«Cuando haya fila, yo te entretengo a la gente».', a: 10, rep: 2, trae: ['cafe', 3] }] }
    ]
  },
  kelvin: {
    carino: '«¡Aquí es que yo hago mi parada!»', premio: 'Le enseñó los atajos a Wandy: el delivery vuelve más rápido.',
    cap: [
      { a: 38, t: '«Este motor lo estoy pagando a plazos. Me faltan seis cuotas y es mío, mío».', r: 'Estaba pagando su motor a plazos.',
        op: [{ t: 'Seis se van volando', d: '«Volando no, que yo manejo suave».', a: 8 }, { t: 'Guarda un chin cada día', d: '«Eso voy a hacer. Una alcancía en la casa».', a: 9 }] },
      { a: 56, t: '«Llevé a una señora a dar a luz. ¡Llegamos a tiempo! Estoy que ni he comido».', r: 'Llevó a una señora a dar a luz y llegó a tiempo.',
        op: [{ t: 'Toma, va por la casa', d: '«¡Tú sí eres gente! Le van a poner Kelvin al niño, creo».', a: 14, rep: 3, da: ['pan', 3] }, { t: '¡Qué susto! ¿Y el bebé?', d: '«Gordito y gritando. Todo bien».', a: 6 }] },
      { a: 76, t: '«¡Pagué la última cuota! Le puse tu colmado en la calcomanía de atrás».', r: 'Terminó de pagar su motor.',
        op: [{ t: '¡Ahora sí es tuyo!', d: '«Dile a Wandy que le voy a enseñar mis atajos».', a: 10, rep: 2 }] }
    ]
  },
  lucia: {
    carino: '«¡Hola! Hoy sí me aprendí la lista de memoria».', premio: 'Su abuela ahora pide por teléfono todos los días.',
    cap: [
      { a: 38, t: '«Mi abuela dice que si traigo bien la devuelta me deja aprender a cocinar».', r: 'Hacía los mandados para que su abuela le enseñara a cocinar.',
        op: [{ t: 'Vamos a contarla juntos', d: '«Cinco, diez, quince… ¡está completa!»', a: 10 }, { t: 'Guárdala en el bolsillo', d: '«En este, que no tiene hoyo».', a: 7 }] },
      { a: 56, t: '«Hoy cocino yo por primera vez. Pero se me olvidó decirte del sazón…»', r: 'Cocinó por primera vez.',
        op: [{ t: 'Llévate dos sobres', d: '«¡Te voy a guardar un plato!»', a: 14, rep: 2, da: ['sazon', 2] }, { t: 'Pregúntale a tu abuela', d: '«Voy corriendo y vuelvo».', a: 4 }] },
      { a: 76, t: '«Mi abuela probó mi moro y se quedó callada. ¡Eso es que le gustó! Te trajimos huevos del patio».', r: 'Su moro dejó callada a su abuela.',
        op: [{ t: '¡Felicidades, chef!', d: '«Dice mi abuela que te va a llamar para los pedidos grandes».', a: 10, rep: 2, trae: ['huevo', 12] }] }
    ]
  },
  erik: {
    carino: '«¡Qué lo qué! ¿Lo dije bien?»', premio: 'Recomienda tu colmado: sube tu reputación cada mañana.',
    cap: [
      { a: 38, t: '«Busco la playa hace dos horas. Tres personas me explicaron y las tres me invitaron a comer».', r: 'Llegó perdido, buscando la playa.',
        op: [{ t: 'Te hago un mapa', d: '«¡Ah! Doblar en la mata de mango. Ahora entiendo».', a: 10 }, { t: 'Aquí se come primero', d: '«Eso me dijeron todos».', a: 8 }] },
      { a: 54, t: '«Ya encontré la playa. Pero volví, porque aquí la gente me saluda. ¿Qué es lo más dominicano que vendes?»', r: 'Encontró la playa y volvió al barrio.',
        op: [{ t: 'Prueba este salami', d: '«Con plátano… ¡ahora no me quiero ir!»', a: 14, rep: 3, da: ['salami', 1] }, { t: 'El fiado', d: '«Leí el letrero: “mañana sí”. ¡Vengo mañana!»', a: 7 }] },
      { a: 74, t: '«Cambié el pasaje: me quedo un mes más. Doña Milagros me está enseñando dominó».', r: 'Se quedó un mes más y aprende dominó.',
        op: [{ t: 'Ya eres del barrio', d: '«Le escribí a mis amigos: si vienen, primero al colmado».', a: 10, rep: 2 }] }
    ]
  }
};
