import styles from "../components/menu.module.css";
import { ThemeToggle } from "./theme";
import Logo from "./logo";
import NavLink from "./navLink";
import Contact from "./contact";
import util from "../styles/util.module.css";
import TabBar from "./tabBar";
import SelectleBanner, { useSelectleBanner } from "./selectleBanner";

export default function Menu() {
  // Today's Selectle: a card in the sidebar on desktop, a bar above the tab
  // bar on phones. One state, so closing either closes both.
  const selectle = useSelectleBanner();

  return (
    <>
      <div className={styles.container}>
        <div className={styles.upper}>
          <div className={styles.mainLogo}>
            <Logo />
          </div>

          <nav className={styles.nav} aria-label='Main'>
            <div className={styles.group}>
              <NavLink svg='recents' href='/' label='Home' shortcut='1' />
              <NavLink svg='about' href='/about' label='About' shortcut='2' />
              <NavLink
                svg='projects'
                href='/projects'
                label='Projects'
                shortcut='3'
              />
              <NavLink
                svg='heart'
                href='/testimonials'
                label='Kind Words'
                shortcut='4'
              />
            </div>

            <div
              className={styles.group}
              role='group'
              aria-labelledby='nav-resources'
            >
              <p className={styles.groupLabel} id='nav-resources'>
                Resources
              </p>
              <NavLink svg='pencil' href='/blog' label='Writing' shortcut='5' />
              <NavLink
                svg='reading'
                href='/reading-list'
                label='Reading List'
                shortcut='6'
              />
              <NavLink
                svg='newsletters'
                href='/tools'
                label='Tools'
                shortcut='7'
              />
              <NavLink
                svg='podcasts'
                href='/podcasts'
                label='Podcasts'
                shortcut='8'
              />
            </div>

            <div
              className={styles.group}
              role='group'
              aria-labelledby='nav-connect'
            >
              <p className={styles.groupLabel} id='nav-connect'>
                Connect
              </p>
              <Contact svg='chat' label='Contact' shortcut='9' />
              <NavLink
                svg='linkedin'
                href='https://www.linkedin.com/in/adam-durrant/'
                label='Linkedin'
                shortcut='0'
                external
              />
            </div>
          </nav>
        </div>
        <div className={styles.foot}>
          {selectle.visible ? <SelectleBanner place='sidebar' {...selectle} /> : null}
          <ThemeToggle className={styles.themeRow} />
        </div>
      </div>
      {selectle.visible ? <SelectleBanner place='bar' {...selectle} /> : null}
      <TabBar />
    </>
  );
}
