document.addEventListener("DOMContentLoaded", () => {
const creditsButton = document.getElementById("home-bt-credits");

```
if (!creditsButton) {
    console.log("UBM Credits: button not found");
    return;
}

console.log("UBM Credits: button found");

creditsButton.addEventListener("click", () => {
    console.log("UBM Credits: CLICKED");
    alert("Credits button works!");
});
```

});
