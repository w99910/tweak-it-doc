import Image from 'next/image'
import { useRouter } from 'next/router'
import { useConfig } from 'nextra-theme-docs'
import svg from './public/logo'

export default {
    logo: <div className="flex items-center gap-x-2" dangerouslySetInnerHTML={{ __html: svg }} ></div>,
    logoLink: 'https://tweakit.today',
    // Per-page <head>: each docs page gets its own title, description and
    // canonical URL. (Previously every page declared tweakit.today as its
    // canonical, which told Google the docs were duplicates of the homepage.)
    head: function Head() {
        const { asPath } = useRouter()
        const { frontMatter, title: pageTitle } = useConfig()
        const path = (asPath || '/').split(/[?#]/)[0]
        const url = 'https://doc.tweakit.today' + path
        // A page's "seoTitle" says what it helps with, for search results.
        const name = frontMatter.seoTitle || pageTitle
        const title = name
            ? `${name} – TweakIt Docs`
            : 'TweakIt Docs – Custom Themes for Any Website'
        const description = frontMatter.description ||
            'How to install and use TweakIt, the browser extension that changes the look of any website.'
        return (
            <>
                <meta charSet="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                <title>{title}</title>
                <meta name="theme-color" content="#3FE3C2" />
                <meta name="description" content={description} />
                <link rel="canonical" href={url} />
                <meta name="application-name" content="TweakIt" />
                <meta name="creator" content="Thomas Brillion" />
                <meta property="og:title" content={title} />
                <meta property="og:description" content={description} />
                <meta property="og:url" content={url} />
                <meta property="og:image" content="https://tweakit.today/og-image.png" />
                <meta property="og:site_name" content="TweakIt" />
                <meta property="og:type" content="article" />
                <meta name="twitter:card" content="summary_large_image" />
                <link rel="shortcut icon" href="/icon64.png" />
                <link rel="icon" href="/icon64.png" />
                <link rel="apple-touch-icon" href="/icon64.png" />
            </>
        )
    },
    darkMode: true,
    color: {
        hue: 168,
        saturation: 75,
        lightness: {
            dark: 57,
            light: 20
        }
    },
    feedback: {
        content: "Question? Send us an email.",
        useLink: () => "mailto:support@tweakit.today"
    },
    editLink: {
        content: null,
    },
    backgroundColor: {
        dark: '#171717',
        light: '#333333',
    },
    footer: {
        component: <footer class="bg-green-gradient py-[5vh] items-center w-full flex justify-center">
            <div class="w-full flex flex-col items-center px-4 sm:w-10/12 md:w-9/12 lg:w-8/12 2xl:w-7/12">
                <img alt="logo" src="/logo.svg" style={{ 'border': 'none' }} />
                <p class="text-text-gray italic mt-4 font-medium px-4 text-lg text-center">Custom themes for any website.
                    Your web, your style.</p>
                <div class="flex sm:flex-row flex-col sm:gap-y-0 gap-y-12 w-full justify-center gap-x-24 mt-12">
                    <div class="flex flex-col gap-y-4 sm:gap-y-8 px-6 sm:px-8">
                        <h2 class="text-primary text-lg">Product</h2>
                        <div class="flex flex-col gap-y-3 sm:gap-y-5">
                            <a href="https://tweakit.today/#features" class="no-underline">Features</a>
                            <a href="https://tweakit.today/themes" class="no-underline">Themes</a>
                            <a href="https://tweakit.today/#pricing" class="no-underline">Pricing</a>
                            <a href="/" class="no-underline">Documentation</a>
                            <a href="https://tweakit.today/#what-tweakit" class="no-underline">Why Us?</a>
                            <a href="https://www.linkedin.com/in/thomas-brillion/" class="no-underline">Creator</a>
                        </div>
                    </div>
                    <div class="flex flex-col gap-y-4 sm:gap-y-8 px-6 sm:px-8">
                        <h2 class="text-primary text-lg">Support</h2>
                        <div class="flex flex-col gap-y-3 sm:gap-y-5">
                            <a href="https://tweakit.today/#frequently-asked-questions" class="no-underline">FAQs</a>
                            <a href="mailto:support@tweakit.today" class="no-underline">Contact Us</a>
                        </div>
                    </div>
                    <div class="flex flex-col gap-y-4 sm:gap-y-8 px-6 sm:px-8">
                        <h2 class="text-primary text-lg">Legal</h2>
                        <div class="flex flex-col gap-y-3 sm:gap-y-5">
                            <a href="https://tweakit.today/privacy-policy" class="no-underline">Privacy Policy</a>
                            <a href="https://tweakit.today/terms-and-conditions" class="no-underline">Terms & Conditions</a>
                        </div>
                    </div>
                </div>
                <p class="mt-20">© {new Date().getFullYear()} TweakIt. All rights reserved.</p>
            </div>
        </footer>
    }
}