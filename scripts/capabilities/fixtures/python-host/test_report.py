import unittest
from report import summarize


class ReportTests(unittest.TestCase):
    def test_result(self):
        self.assertEqual(summarize([2, -1, 3]), {"count": 3, "total": 4})

    def test_empty(self):
        self.assertEqual(summarize([]), {"count": 0, "total": 0})

    def test_reject_boolean(self):
        with self.assertRaisesRegex(ValueError, "integers"):
            summarize([True])

    def test_reject_non_list(self):
        with self.assertRaisesRegex(ValueError, "integers"):
            summarize({"value": 1})


if __name__ == "__main__":
    unittest.main()
