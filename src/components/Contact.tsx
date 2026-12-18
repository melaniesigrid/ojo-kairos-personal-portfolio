import Shutter from './Shutter';

const EMAIL = 'hello@melaniebaratto.com';
const LINKS = ['GitHub', 'LinkedIn', 'Read.cv'];

export default function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <Shutter name="contact" />
      <canvas className="contact__scene" id="phones" aria-hidden="true" />
      <p className="contact__head">（ 03 ） Contact</p>

      <div className="contact__reach">
        <a className="contact__mail" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
        <ul className="contact__links">
          {LINKS.map((link) => (
            <li key={link}>
              <span>{link}</span>
            </li>
          ))}
        </ul>
      </div>

      <h2 className="contact__title" id="contact-title">
        <span className="l">Every line</span> <span className="l">is a small</span>{' '}
        <span className="l">
          <em>act of care.</em>
        </span>
      </h2>

      <p className="contact__foot">
        <span>
          {'It’s '}
          <time id="contact-time">--:--</time>
          {' where Melanie is.'}
        </span>
        <a data-scroll="#top" role="link" tabIndex={0}>
          Back to twelve ↑
        </a>
      </p>
    </section>
  );
}
