function klikLed() {
  document.forms.form1.submit();
}

function vraagKnop() {
  fetch('button.cgi')
    .then((antwoord) => antwoord.text())
    .then((res) => toonKnop(res));
}

function toonKnop(res) {
  const vakje = document.getElementById('checkboxButton');
  if (res == 'checked') vakje.setAttribute('checked', '');
  else vakje.removeAttribute('checked');
}
