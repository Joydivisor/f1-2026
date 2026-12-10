(() => {
  const section = document.documentElement.dataset.collectionSection;
  const fragment = location.hash.slice(1);
  const rootFragments = ["top", "main", "album", "engineering", "archive", "radio"];
  const target = /^[a-z][a-z0-9-]*$/.test(fragment) && !rootFragments.includes(fragment)
    ? "/" + fragment
    : "";
  location.replace("index.html" + location.search + "#collection/" + section + target);
})();
