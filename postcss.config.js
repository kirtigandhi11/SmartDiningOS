module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {
      overrideBrowserslist: [
        "> 1%",
        "last 2 versions",
        "not dead",
        "Chrome >= 60",
        "Firefox >= 60",
        "Safari >= 12",
        "Edge >= 79",
        "iOS >= 12",
        "Android >= 6"
      ],
    },
  },
}

