/** What the example application says, in the three languages and at the three levels. */

import type {Locale, Named, Phrase, QuizQuestion} from "@tui-core/kit";

/** What the sentence of the panel is built from. */
export interface ExampleFacts {
  /** The angle of the dial, as a person reads it. */
  readonly angle: string;
  /** How far apart the two objects lie, as a person reads it. */
  readonly distance: string;
  /** Whether the dial is on the surface at all. */
  readonly dial: boolean;
  /** Whether the object which is read from where it lies is on the surface. */
  readonly probe: boolean;
}

export interface ExampleCopy {
  /** What this table is called, which is the title of its panel. */
  readonly title: string;
  /** What the table is, in the note behind its title and on the page it opens with. */
  readonly about: Phrase;
  /** Two things worth trying, for somebody who does not know where to start. */
  readonly tries: readonly Phrase[];
  /** The three questions behind the button in the near corner. */
  readonly quiz: readonly QuizQuestion[];
  /** The two objects: the dial, and the one which is read from where it lies. */
  readonly roles: Readonly<Record<"dial" | "probe", Named>>;
  /** The two numbers of the band at the top. */
  readonly stats: Readonly<Record<"angle" | "distance", Named>>;
  /** The words written into the drawing itself, which are read at a glance. */
  readonly scene: Readonly<Record<"dial" | "probe" | "span" | "nothing", string>>;
  /** The line on the card beside an object, which says what the table makes of it. */
  readonly notes: Readonly<Record<"dial" | "probe", Phrase>>;
  /** What the table is showing right now, in one sentence. */
  readonly reading: (facts: ExampleFacts) => string;
  /** What the boot screen says while the page is starting. */
  readonly loading: string;
}

const EN: ExampleCopy = {
  title: "The example table",
  about: {
    child: "Two things lie on the table. One you turn, and one you slide. The table tells you how far you turned the first one and how far apart the two of them are.",
    adult: "An example of the tangible input layer and the widget kit, with no model behind it. One object is a dial, so the way it is turned is the value it carries; the other is read from where it lies. The table computes the angle of the dial and the distance between the two, and nothing else.",
    expert: "A reference caller of @tui-core/kit over @tui-core/input. One role reads absolutely, so the orientation of the token is the value; the other is a position role and has no dial. The only quantities are the angle of the first, mapped over its declared range, and the distance between the two tokens as a share of the diagonal of the surface.",
  },
  tries: [
    {
      child: "Turn the first object. The number at the top turns with it.",
      adult: "Turn the dial. The angle at the top follows it, and the band around the object grows the further it is from where it started.",
      expert: "Turn the dial: the value is read from the orientation of the token over the absolute span of its range, and the band shows the signed departure from its reference.",
    },
    {
      child: "Slide the second thing away from the first one. The line between them gets longer.",
      adult: "Slide the second object across the table. The line between the two is the distance the band reads, which is what an object that carries its meaning in its position is for.",
      expert: "Translate the position token: its angle is never read, and the distance is taken between the two token centres in the pixels of the surface.",
    },
  ],
  quiz: [
    {
      id: "angle",
      ask: "The first object is turned. What does the table read from it?",
      choices: [
        {id: "angle", label: "How far round it has been turned"},
        {id: "place", label: "Where on the table it lies"},
        {id: "nothing", label: "Nothing, it is only a picture"},
      ],
      answer: "angle",
      because: "It is a dial: the way it points is the value it carries, so a printed arrow on a real puck points straight at the number.",
      tryIt: "Try it: turn it all the way round and watch the angle run to the end of its range.",
    },
    {
      id: "distance",
      ask: "The second object is slid to the other side of the table. What changes?",
      choices: [
        {id: "distance", label: "The distance between the two objects"},
        {id: "angle", label: "The angle of the dial"},
        {id: "nothing", label: "Nothing at all"},
      ],
      answer: "distance",
      because: "The second object carries its meaning in its position, not in its angle, so turning it says nothing and moving it says everything.",
      tryIt: "Try it: turn the second object on the spot, and watch the numbers stand still.",
    },
    {
      id: "marker",
      ask: "A third object is put on the surface. What does the table do?",
      choices: [
        {id: "says", label: "It says that it does not know that one"},
        {id: "third", label: "It reads it as a third dial"},
        {id: "stops", label: "It stops"},
      ],
      answer: "says",
      because: "The panel names the objects this table reads and then names the ones lying on it that it does not, so an object from another table is answered rather than ignored.",
      tryIt: "Try it: put a third object down and read the hint under the legend.",
    },
  ],
  roles: {
    dial: {
      label: {child: "The turning thing", adult: "The dial", expert: "The dial"},
      info: {
        child: "Turn it, and the table says how far round you turned it.",
        adult: "Turn it: the way it points is the value it carries, read straight off the table.",
        expert: "An absolute role: the orientation of the token is mapped over the declared range, with a plateau at each end of the span.",
      },
      more: {
        child: "A real table has round pieces with an arrow painted on them. The arrow points at the number.",
        adult: "An object which reads absolutely is the one a person can read without the screen: the arrow printed on the puck points at the value, so the table is legible when it is switched off.",
        expert: "Absolute reading is what makes a tangible control stateless. The token carries no memory of where it was put down, so the surface and the puck never disagree, which is the whole argument for the mode.",
      },
    },
    probe: {
      label: {child: "The sliding thing", adult: "The marker", expert: "The position object"},
      info: {
        child: "Push it around. The table says how far it is from the turning thing.",
        adult: "Slide it anywhere: where it lies is what it means, so the table reads its place and never its angle.",
        expert: "A position role: the token has no dial, and the distance to the dial is taken in the pixels of the surface.",
      },
      more: {
        child: "Some pieces mean something because of where you put them, like a pin in a map.",
        adult: "An object which carries its meaning in its position is an instrument that acts on whatever lies under it: a probe, a lens, a pin in a map. An arc around it would be a lie, so the kit draws none.",
        expert: "A position role is drawn as a plain card without the dial, the track or the band, because every one of those would promise a reading that the mode does not take.",
      },
    },
  },
  stats: {
    angle: {
      label: {child: "Turned", adult: "Angle", expert: "Angle"},
      info: {
        child: "How far round the turning thing has been turned.",
        adult: "The angle of the dial, counted from the mark it rests at when nothing has been turned.",
        expert: "The value of the absolute role in degrees, zero at its reference and signed in the direction of the turn.",
      },
    },
    distance: {
      label: {child: "Apart", adult: "Distance", expert: "Distance"},
      info: {
        child: "How far the two things are from each other.",
        adult: "How far apart the two objects lie, as a share of the whole table, so it reads the same on a laptop and on the glass.",
        expert: "The distance between the two token centres, as a percentage of the diagonal of the surface, which makes it independent of the size of the glass.",
      },
    },
  },
  scene: {
    dial: "The dial",
    probe: "The marker",
    span: "Apart",
    nothing: "Put the two objects on the table",
  },
  notes: {
    dial: {
      child: "Keep turning and the number keeps going up.",
      adult: "The angle is read from the way this object points.",
      expert: "Absolute role: the orientation of the token is the value.",
    },
    probe: {
      child: "Move me, do not turn me.",
      adult: "Where this object lies is what it means.",
      expert: "Position role: the angle of the token is never read.",
    },
  },
  reading: facts => {
    if (!facts.dial && !facts.probe) {
      return "Nothing is on the surface yet. Put the dial down and turn it, and lay the marker anywhere on the table.";
    }
    if (!facts.probe) {
      return `The dial stands at ${facts.angle} degrees. The marker is not on the surface, so there is no distance to read.`;
    }
    if (!facts.dial) {
      return `The marker lies on the table, ${facts.distance} of it from the middle. The dial is not on the surface, so there is no angle to read.`;
    }
    return `The dial stands at ${facts.angle} degrees, and the two objects lie ${facts.distance} of the table apart.`;
  },
  loading: "Starting the example...",
};

const DE: ExampleCopy = {
  title: "Der Beispieltisch",
  about: {
    child: "Zwei Dinge liegen auf dem Tisch. Eines drehst du, eines schiebst du. Der Tisch sagt dir, wie weit du gedreht hast und wie weit die zwei voneinander entfernt sind.",
    adult: "Ein Beispiel für die Eingabeschicht und den Baukasten, ohne ein Modell dahinter. Ein Objekt ist ein Drehknopf, seine Ausrichtung ist sein Wert; das andere wird daran gelesen, wo es liegt. Der Tisch rechnet den Winkel des Drehknopfs und den Abstand der beiden aus, und sonst nichts.",
    expert: "Ein Referenzaufrufer von @tui-core/kit über @tui-core/input. Eine Rolle liest absolut, die Ausrichtung des Tokens ist also der Wert; die andere ist eine Positionsrolle und hat keinen Drehknopf. Die einzigen Größen sind der Winkel der ersten, abgebildet auf ihren Bereich, und der Abstand der beiden Tokens als Anteil der Diagonale der Fläche.",
  },
  tries: [
    {
      child: "Dreh das erste Ding. Die Zahl oben dreht sich mit.",
      adult: "Dreh den Drehknopf. Der Winkel oben folgt ihm, und das Band um das Objekt wird dicker, je weiter es von seinem Ausgangspunkt weg ist.",
      expert: "Dreh den Drehknopf: der Wert wird aus der Ausrichtung des Tokens über die absolute Spanne seines Bereichs gelesen, und das Band zeigt die vorzeichenbehaftete Abweichung von seiner Referenz.",
    },
    {
      child: "Schieb das zweite Ding vom ersten weg. Die Linie zwischen ihnen wird länger.",
      adult: "Schieb das zweite Objekt über den Tisch. Die Linie zwischen den beiden ist der Abstand, den das Band liest, und genau dafür ist ein Objekt da, das seine Bedeutung in seiner Lage trägt.",
      expert: "Verschieb das Positions-Token: sein Winkel wird nie gelesen, und der Abstand wird zwischen den beiden Token-Mittelpunkten in den Pixeln der Fläche genommen.",
    },
  ],
  quiz: [
    {
      id: "angle",
      ask: "Das erste Objekt wird gedreht. Was liest der Tisch daran ab?",
      choices: [
        {id: "angle", label: "Wie weit es gedreht wurde"},
        {id: "place", label: "Wo auf dem Tisch es liegt"},
        {id: "nothing", label: "Nichts, es ist nur ein Bild"},
      ],
      answer: "angle",
      because: "Es ist ein Drehknopf: die Richtung, in die er zeigt, ist sein Wert, und ein aufgedruckter Pfeil auf einem echten Puck zeigt damit direkt auf die Zahl.",
      tryIt: "Probier es: dreh ihn bis zum Anschlag und sieh zu, wie der Winkel an das Ende seines Bereichs läuft.",
    },
    {
      id: "distance",
      ask: "Das zweite Objekt wird auf die andere Seite des Tisches geschoben. Was ändert sich?",
      choices: [
        {id: "distance", label: "Der Abstand zwischen den beiden Objekten"},
        {id: "angle", label: "Der Winkel des Drehknopfs"},
        {id: "nothing", label: "Überhaupt nichts"},
      ],
      answer: "distance",
      because: "Das zweite Objekt trägt seine Bedeutung in seiner Lage und nicht in seinem Winkel. Drehen sagt also nichts und Verschieben alles.",
      tryIt: "Probier es: dreh das zweite Objekt auf der Stelle und sieh zu, wie die Zahlen stehen bleiben.",
    },
    {
      id: "marker",
      ask: "Ein drittes Objekt wird auf die Fläche gelegt. Was macht der Tisch?",
      choices: [
        {id: "says", label: "Er sagt, dass er dieses Objekt nicht kennt"},
        {id: "third", label: "Er liest es als dritten Drehknopf"},
        {id: "stops", label: "Er bleibt stehen"},
      ],
      answer: "says",
      because: "Das Feld nennt die Objekte, die dieser Tisch liest, und danach die, die darauf liegen und die er nicht kennt. Ein Objekt von einem anderen Tisch wird also beantwortet und nicht übergangen.",
      tryIt: "Probier es: leg ein drittes Objekt hin und lies den Hinweis unter der Liste.",
    },
  ],
  roles: {
    dial: {
      label: {child: "Das Drehding", adult: "Der Drehknopf", expert: "Der Drehknopf"},
      info: {
        child: "Dreh daran, und der Tisch sagt, wie weit du gedreht hast.",
        adult: "Dreh daran: die Richtung, in die es zeigt, ist sein Wert, direkt am Tisch ablesbar.",
        expert: "Eine absolute Rolle: die Ausrichtung des Tokens wird auf den angegebenen Bereich abgebildet, mit einem Plateau an jedem Ende der Spanne.",
      },
      more: {
        child: "Ein echter Tisch hat runde Stücke mit einem aufgemalten Pfeil. Der Pfeil zeigt auf die Zahl.",
        adult: "Ein Objekt, das absolut liest, ist das Objekt, das man auch ohne Bildschirm lesen kann: der aufgedruckte Pfeil zeigt auf den Wert, und der Tisch bleibt damit lesbar, wenn er aus ist.",
        expert: "Absolutes Lesen macht ein greifbares Bedienelement zustandsfrei. Das Token erinnert sich nicht daran, wo es hingelegt wurde, Fläche und Puck widersprechen sich also nie, und das ist das ganze Argument für diesen Modus.",
      },
    },
    probe: {
      label: {child: "Das Schiebeding", adult: "Die Marke", expert: "Das Positionsobjekt"},
      info: {
        child: "Schieb es herum. Der Tisch sagt, wie weit es vom Drehding weg ist.",
        adult: "Schieb es irgendwohin: wo es liegt, ist seine Bedeutung, der Tisch liest also seine Lage und nie seinen Winkel.",
        expert: "Eine Positionsrolle: das Token hat keinen Drehknopf, und der Abstand zum Drehknopf wird in den Pixeln der Fläche genommen.",
      },
      more: {
        child: "Manche Stücke bedeuten etwas, weil du sie irgendwohin legst, so wie eine Nadel in einer Landkarte.",
        adult: "Ein Objekt, das seine Bedeutung in seiner Lage trägt, ist ein Werkzeug, das auf das wirkt, was darunter liegt: eine Sonde, eine Lupe, eine Nadel in einer Karte. Ein Bogen um es herum wäre eine Lüge, der Baukasten zeichnet also keinen.",
        expert: "Eine Positionsrolle wird als schlichte Karte ohne Drehknopf, Bahn und Band gezeichnet, weil jedes davon eine Ablesung versprechen würde, die dieser Modus nicht vornimmt.",
      },
    },
  },
  stats: {
    angle: {
      label: {child: "Gedreht", adult: "Winkel", expert: "Winkel"},
      info: {
        child: "Wie weit das Drehding gedreht wurde.",
        adult: "Der Winkel des Drehknopfs, gezählt von der Marke, auf der er ruht, wenn nichts gedreht wurde.",
        expert: "Der Wert der absoluten Rolle in Grad, null an ihrer Referenz und vorzeichenbehaftet in Drehrichtung.",
      },
    },
    distance: {
      label: {child: "Auseinander", adult: "Abstand", expert: "Abstand"},
      info: {
        child: "Wie weit die zwei Dinge voneinander entfernt sind.",
        adult: "Wie weit die beiden Objekte auseinanderliegen, als Anteil des ganzen Tisches, damit es auf dem Laptop und auf dem Glas gleich zu lesen ist.",
        expert: "Der Abstand der beiden Token-Mittelpunkte als Prozent der Diagonale der Fläche, was ihn von der Größe des Glases unabhängig macht.",
      },
    },
  },
  scene: {
    dial: "Der Drehknopf",
    probe: "Die Marke",
    span: "Abstand",
    nothing: "Leg die zwei Objekte auf den Tisch",
  },
  notes: {
    dial: {
      child: "Dreh weiter, dann wird die Zahl weiter größer.",
      adult: "Der Winkel wird daran gelesen, wohin dieses Objekt zeigt.",
      expert: "Absolute Rolle: die Ausrichtung des Tokens ist der Wert.",
    },
    probe: {
      child: "Schieb mich, dreh mich nicht.",
      adult: "Wo dieses Objekt liegt, ist seine Bedeutung.",
      expert: "Positionsrolle: der Winkel des Tokens wird nie gelesen.",
    },
  },
  reading: facts => {
    if (!facts.dial && !facts.probe) {
      return "Es liegt noch nichts auf der Fläche. Leg den Drehknopf hin und dreh daran, und leg die Marke irgendwohin auf den Tisch.";
    }
    if (!facts.probe) {
      return `Der Drehknopf steht auf ${facts.angle} Grad. Die Marke liegt nicht auf der Fläche, es gibt also keinen Abstand zu lesen.`;
    }
    if (!facts.dial) {
      return `Die Marke liegt auf dem Tisch, ${facts.distance} davon von der Mitte entfernt. Der Drehknopf liegt nicht auf der Fläche, es gibt also keinen Winkel zu lesen.`;
    }
    return `Der Drehknopf steht auf ${facts.angle} Grad, und die beiden Objekte liegen ${facts.distance} des Tisches auseinander.`;
  },
  loading: "Das Beispiel startet...",
};

const ES: ExampleCopy = {
  title: "La mesa de ejemplo",
  about: {
    child: "Hay dos cosas sobre la mesa. Una se gira y la otra se desliza. La mesa te dice cuánto has girado la primera y a qué distancia están una de la otra.",
    adult: "Un ejemplo de la capa de entrada y del kit de piezas, sin ningún modelo detrás. Un objeto es un mando, así que su orientación es su valor; el otro se lee por el lugar donde está. La mesa calcula el ángulo del mando y la distancia entre los dos, y nada más.",
    expert: "Un consumidor de referencia de @tui-core/kit sobre @tui-core/input. Un rol lee de forma absoluta, así que la orientación del token es el valor; el otro es un rol de posición y no tiene mando. Las únicas magnitudes son el ángulo del primero, proyectado sobre su rango declarado, y la distancia entre los dos tokens como fracción de la diagonal de la superficie.",
  },
  tries: [
    {
      child: "Gira la primera cosa. El número de arriba gira con ella.",
      adult: "Gira el mando. El ángulo de arriba lo sigue, y la banda alrededor del objeto crece cuanto más lejos está de donde empezó.",
      expert: "Gira el mando: el valor se lee de la orientación del token sobre el tramo absoluto de su rango, y la banda muestra la desviación con signo respecto a su referencia.",
    },
    {
      child: "Aleja la segunda cosa de la primera. La línea entre ellas se hace más larga.",
      adult: "Desliza el segundo objeto por la mesa. La línea entre los dos es la distancia que lee la banda, y para eso sirve un objeto que lleva su significado en su lugar.",
      expert: "Traslada el token de posición: su ángulo nunca se lee, y la distancia se toma entre los dos centros de los tokens en los píxeles de la superficie.",
    },
  ],
  quiz: [
    {
      id: "angle",
      ask: "Se gira el primer objeto. ¿Qué lee la mesa en él?",
      choices: [
        {id: "angle", label: "Cuánto se ha girado"},
        {id: "place", label: "En qué lugar de la mesa está"},
        {id: "nothing", label: "Nada, solo es un dibujo"},
      ],
      answer: "angle",
      because: "Es un mando: la dirección a la que apunta es su valor, así que una flecha impresa en una pieza real apunta directamente al número.",
      tryIt: "Pruébalo: gíralo hasta el tope y mira cómo el ángulo llega al final de su rango.",
    },
    {
      id: "distance",
      ask: "El segundo objeto se desliza al otro lado de la mesa. ¿Qué cambia?",
      choices: [
        {id: "distance", label: "La distancia entre los dos objetos"},
        {id: "angle", label: "El ángulo del mando"},
        {id: "nothing", label: "Nada en absoluto"},
      ],
      answer: "distance",
      because: "El segundo objeto lleva su significado en su lugar y no en su ángulo, así que girarlo no dice nada y moverlo lo dice todo.",
      tryIt: "Pruébalo: gira el segundo objeto sin moverlo de sitio y mira cómo los números se quedan quietos.",
    },
    {
      id: "marker",
      ask: "Se pone un tercer objeto sobre la superficie. ¿Qué hace la mesa?",
      choices: [
        {id: "says", label: "Dice que no conoce ese objeto"},
        {id: "third", label: "Lo lee como un tercer mando"},
        {id: "stops", label: "Se detiene"},
      ],
      answer: "says",
      because: "El panel nombra los objetos que esta mesa lee y después los que están sobre ella y no conoce, así que un objeto de otra mesa recibe una respuesta en lugar de ser ignorado.",
      tryIt: "Pruébalo: pon un tercer objeto y lee el aviso debajo de la lista.",
    },
  ],
  roles: {
    dial: {
      label: {child: "La cosa que gira", adult: "El mando", expert: "El mando"},
      info: {
        child: "Gíralo, y la mesa dice cuánto lo has girado.",
        adult: "Gíralo: la dirección a la que apunta es su valor, legible directamente en la mesa.",
        expert: "Un rol absoluto: la orientación del token se proyecta sobre el rango declarado, con una meseta en cada extremo del tramo.",
      },
      more: {
        child: "Una mesa de verdad tiene piezas redondas con una flecha pintada. La flecha apunta al número.",
        adult: "Un objeto que lee de forma absoluta es el que una persona puede leer sin la pantalla: la flecha impresa en la pieza apunta al valor, así que la mesa sigue siendo legible cuando está apagada.",
        expert: "La lectura absoluta es lo que hace que un control tangible no tenga estado. El token no recuerda dónde se dejó, así que la superficie y la pieza nunca se contradicen, y ese es todo el argumento a favor del modo.",
      },
    },
    probe: {
      label: {child: "La cosa que se desliza", adult: "La marca", expert: "El objeto de posición"},
      info: {
        child: "Muévelo por la mesa. La mesa dice a qué distancia está de la cosa que gira.",
        adult: "Deslízalo a cualquier sitio: donde está es lo que significa, así que la mesa lee su lugar y nunca su ángulo.",
        expert: "Un rol de posición: el token no tiene mando, y la distancia al mando se toma en los píxeles de la superficie.",
      },
      more: {
        child: "Algunas piezas significan algo por el sitio donde las pones, como un alfiler en un mapa.",
        adult: "Un objeto que lleva su significado en su lugar es un instrumento que actúa sobre lo que queda debajo: una sonda, una lente, un alfiler en un mapa. Un arco a su alrededor sería una mentira, así que el kit no dibuja ninguno.",
        expert: "Un rol de posición se dibuja como una tarjeta simple, sin mando, sin pista y sin banda, porque cada una de esas piezas prometería una lectura que el modo no realiza.",
      },
    },
  },
  stats: {
    angle: {
      label: {child: "Girado", adult: "Ángulo", expert: "Ángulo"},
      info: {
        child: "Cuánto se ha girado la cosa que gira.",
        adult: "El ángulo del mando, contado desde la marca en la que descansa cuando no se ha girado nada.",
        expert: "El valor del rol absoluto en grados, cero en su referencia y con signo en el sentido del giro.",
      },
    },
    distance: {
      label: {child: "Separados", adult: "Distancia", expert: "Distancia"},
      info: {
        child: "A qué distancia están las dos cosas una de la otra.",
        adult: "A qué distancia están los dos objetos, como fracción de la mesa entera, para que se lea igual en un portátil y en el cristal.",
        expert: "La distancia entre los dos centros de los tokens, como porcentaje de la diagonal de la superficie, lo que la hace independiente del tamaño del cristal.",
      },
    },
  },
  scene: {
    dial: "El mando",
    probe: "La marca",
    span: "Distancia",
    nothing: "Pon los dos objetos sobre la mesa",
  },
  notes: {
    dial: {
      child: "Sigue girando y el número sigue subiendo.",
      adult: "El ángulo se lee de la dirección a la que apunta este objeto.",
      expert: "Rol absoluto: la orientación del token es el valor.",
    },
    probe: {
      child: "Muéveme, no me gires.",
      adult: "Donde está este objeto es lo que significa.",
      expert: "Rol de posición: el ángulo del token nunca se lee.",
    },
  },
  reading: facts => {
    if (!facts.dial && !facts.probe) {
      return "Todavía no hay nada sobre la superficie. Pon el mando y gíralo, y deja la marca en cualquier sitio de la mesa.";
    }
    if (!facts.probe) {
      return `El mando está en ${facts.angle} grados. La marca no está sobre la superficie, así que no hay distancia que leer.`;
    }
    if (!facts.dial) {
      return `La marca está sobre la mesa, a ${facts.distance} de ella desde el centro. El mando no está sobre la superficie, así que no hay ángulo que leer.`;
    }
    return `El mando está en ${facts.angle} grados, y los dos objetos están separados ${facts.distance} de la mesa.`;
  },
  loading: "Arrancando el ejemplo...",
};

export const EXAMPLE_TEXT: Readonly<Record<Locale, ExampleCopy>> = {en: EN, de: DE, es: ES};
