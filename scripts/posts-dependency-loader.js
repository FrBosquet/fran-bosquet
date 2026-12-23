const { createHash } = require('crypto')
const fs = require('fs')
const path = require('path')

const POSTS_DIRECTORY = path.join(__dirname, '..', 'posts')

/**
 * Dev only. Posts are read with fs at render time, so the bundler does not know
 * about them. This declares every post as a dependency of the module and adds a
 * content hash to it, so that editing a post refreshes the page.
 */
module.exports = function postsDependencyLoader(source) {
  const hash = createHash('sha1')

  this.addContextDependency(POSTS_DIRECTORY)

  fs.readdirSync(POSTS_DIRECTORY, { recursive: true })
    .filter((name) => name.endsWith('.mdx'))
    .sort()
    .forEach((name) => {
      const filename = path.join(POSTS_DIRECTORY, name)

      this.addDependency(filename)
      hash.update(name).update(fs.readFileSync(filename))
    })

  return `${source}\nexport const postsRevision = '${hash.digest('hex')}'\n`
}
