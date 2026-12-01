(function () {
  function initSalonCalc() {
    var selHall = document.getElementsByClassName('sl-in-hall')[0];
    var rangeHours = document.getElementsByClassName('sl-in-hours')[0];
    var outHours = document.getElementsByClassName('sl-out-hours')[0];
    var extraCbs = document.getElementsByClassName('sl-extra-cb');

    var outBase = document.getElementsByClassName('sl-sum-base')[0];
    var outExtras = document.getElementsByClassName('sl-sum-extras')[0];
    var outDisc = document.getElementsByClassName('sl-sum-disc')[0];
    var outFinal = document.getElementsByClassName('sl-sum-final')[0];

    if (!selHall || !rangeHours) return;

    function fmt(num) {
      return num.toLocaleString('tr-TR') + ' TL';
    }

    function updateRentalCalc() {
      var rate = parseInt(selHall.value, 10) || 1500;
      var hours = parseInt(rangeHours.value, 10) || 2;
      if (outHours) outHours.textContent = hours + ' Saat';

      var base = rate * hours;
      var extras = 0;
      for (var i = 0; i < extraCbs.length; i++) {
        if (extraCbs[i].checked) {
          extras += parseInt(extraCbs[i].value, 10) || 0;
        }
      }

      var discount = hours >= 4 ? Math.round(base * 0.15) : 0;
      var finalTotal = base + extras - discount;

      if (outBase) outBase.textContent = fmt(base);
      if (outExtras) outExtras.textContent = fmt(extras);
      if (outDisc) outDisc.textContent = discount > 0 ? '-' + fmt(discount) : '0 TL';
      if (outFinal) outFinal.textContent = fmt(finalTotal);
    }

    selHall.addEventListener('change', updateRentalCalc);
    rangeHours.addEventListener('input', updateRentalCalc);
    rangeHours.addEventListener('change', updateRentalCalc);

    for (var i = 0; i < extraCbs.length; i++) {
      extraCbs[i].addEventListener('change', updateRentalCalc);
    }

    var pickBtns = document.getElementsByClassName('sl-pick-hall');
    var calcAnchor = document.getElementsByClassName('sl-calc-anchor')[0];
    for (var j = 0; j < pickBtns.length; j++) {
      pickBtns[j].addEventListener('click', function () {
        var key = this.getAttribute('data-hall');
        var opts = selHall.getElementsByTagName('option');
        for (var k = 0; k < opts.length; k++) {
          if (opts[k].getAttribute('data-key') === key) {
            selHall.selectedIndex = k;
            break;
          }
        }
        updateRentalCalc();
        if (calcAnchor && calcAnchor.scrollIntoView) {
          calcAnchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    }

    updateRentalCalc();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSalonCalc);
  } else {
    initSalonCalc();
  }
})();