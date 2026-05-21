type Props = {
  /** Optional class to tweak placement (e.g. compact when shown in-game). */
  className?: string;
};

export function FAQ({ className }: Props) {
  return (
    <section className={`faq-section ${className ?? ''}`}>
      <h2>FAQ</h2>

      <details>
        <summary>What do I do first?</summary>
        <p>
          You start in late winter, so most crops aren't in season yet. Use
          those early turns to <b>work in town</b> (build cash), do{' '}
          <b>family time</b> (raise morale, which raises your AP cap), and{' '}
          <b>field maintenance</b> (build soil health for the planting season).
        </p>
      </details>

      <details>
        <summary>How long does the game take?</summary>
        <p>
          About 15 minutes per in-game year. A 1-year game is a quick taste;
          a 3-year game gives you time to see perennials (almonds, peaches,
          grapes) actually pay off.
        </p>
      </details>

      <details>
        <summary>What happens if I run out of food?</summary>
        <p>
          One full week with not enough food in storage for the family ends the
          game. You can refill the pantry by moving harvested crops into it
          (the <b>→ pantry</b> button) or by buying food at the market
          ($100 per week of food, which is one unit per household member).
        </p>
      </details>

      <details>
        <summary>What is AP?</summary>
        <p>
          Action Points — your household's weekly labor budget. Planting,
          harvesting, irrigation, and off-farm work all cost AP. AP resets
          every turn. Low morale (under 70) costs you AP next turn.
        </p>
      </details>

      <details>
        <summary>How long do crops take to grow?</summary>
        <p>
          Every crop has a base grow time shown as a little pill in the plant
          list (e.g. corn = <b>14w</b>, lettuce = <b>6w</b>, almond trees ={' '}
          <b>32w</b>). That's the ballpark under ideal conditions.
        </p>
        <p>
          Open a growing tile and you'll see how long it will take the crop to
          be ready. It is variable to luck, and affected by moisture, soil
          health, and season.
        </p>
      </details>

      <details>
        <summary>What are the four spheres?</summary>
        <p>
          The atmosphere is the air, the Geosphere is rock and soil, the
          biosphere is all living things, and the hydrosphere is all water.
          Every event and decision in this game (and in life) is tied to these
          four spheres, even when we don't realize it!
        </p>
      </details>

      <details>
        <summary>Does the game save?</summary>
        <p>Sadly no, maybe later but I couldn't get that to work :/</p>
      </details>

      <details>
        <summary>Why these three locations? What about other countries?</summary>
        <p>
          The three locations — Iowa, California, and Georgia — were picked
          because they cover three really different American farming systems:
          Midwest commodity grain, irrigated specialty crops on the West Coast,
          and Southeast row crops + orchards. Each one shows the four spheres
          interacting in distinct ways.
        </p>
        <p>
          I thought about a lot of other places, the Canadian Praries,
          Southern China, Argentna, New Zealand, Kenya, Colombia, Israel,
          Ukraine, or Turkey.
        </p>
        <p>
          I decided to keep it in America because I thought it would make more
          sense to the player, and be easier to design and code.
        </p>
      </details>

      <details>
        <summary>Why is the game called Farmy Trail?</summary>
        <p>
          When I was in 7th grade, I coded a game for history class called
          "hades' trail" that was heavily inspired by the Oregon Trail. This
          name is an ode to that.
        </p>
      </details>
    </section>
  );
}
