import 'package:intl/intl.dart';

import '../common_lib.dart';

// core extensions
extension ExtendedIterable<E> on Iterable<E> {
  Iterable<T> mapIndexed<T>(T Function(E e, int i) f) {
    var i = 0;
    return map((e) => f(e, i++));
  }

  void forEachIndexed(void Function(E e, int i) f) {
    var i = 0;
    forEach((e) => f(e, i++));
  }

  Iterable<E> whereIndex(bool Function(E e, int i) f) {
    var i = 0;
    return where((e) => f(e, i++));
  }

  bool eq<T>(Iterable<T> other) {
    if (length != other.length) {
      return false;
    }

    for (final element in this) {
      if (!other.contains(element)) {
        return false;
      }
    }

    return true;
  }
}

extension ExtendedString on String {
  String castInLength(int max) {
    return length <= max || max == 0 ? this : "${substring(0, max)} ...";
  }
}

extension ExtendedNum on num {
  String castWithDot() {
    final f = NumberFormat("###,###.###", "tr_TR");
    return f.format(this);
  }
}

extension BuildContextExtensions on BuildContext {
  double get width => MediaQuery.of(this).size.width;
  double get height => MediaQuery.of(this).size.height;

  ColorsClass get colors =>
      Theme.of(this).brightness == Brightness.light ? lightColors : darkColors;

  Brightness get brightness => Theme.of(this).brightness;

  void push(Widget widget) {
    Navigator.of(this).push(MaterialPageRoute(builder: (context) => widget));
  }

  void pop() {
    Navigator.of(this).pop();
  }

  void pushAndRemoveUntil(Widget widget) {
    Navigator.of(this).pushAndRemoveUntil(
        MaterialPageRoute(builder: (context) => widget), (route) => false);
  }
}
