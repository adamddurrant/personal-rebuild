import styles from "../components/menu.module.css";
import { ThemeChanger } from "./theme";
import Logo from "./logo";
import NavLink from "./navLink";
import Contact from "./contact";
import util from "../styles/util.module.css";
import TabBar from "./tabBar";
import TopBar from "./topBar";

export default function Menu() {
  return (
    <>
      <div className={styles.container}>
        <div className={styles.upper}>
          <div className={styles.mainLogo}>
            <Logo />
          </div>

          <nav className={styles.nav} aria-label='Main'>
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
            <p className={styles.divider}>Resources</p>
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
            <p className={styles.divider}>Connect</p>
            <Contact svg='chat' label='Contact' shortcut='9' />
            <NavLink
              svg='linkedin'
              href='https://www.linkedin.com/in/adam-durrant/'
              label='Linkedin'
              shortcut='0'
              external
            />
          </nav>
        </div>
        <ThemeChanger />
      </div>
      <TopBar />
      <TabBar />
    </>
  );
}
