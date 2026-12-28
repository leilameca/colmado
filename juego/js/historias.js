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
  }
};
