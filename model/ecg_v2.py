
import torch
import torch.nn as nn
import torch.nn.functional as F


class SE(nn.Module):
    def __init__(self, c, r=8):
        super().__init__()
        self.f1 = nn.Linear(c, c // r)
        self.f2 = nn.Linear(c // r, c)

    def forward(self, x):
        w = torch.sigmoid(
            self.f2(F.relu(self.f1(x.mean(-1))))
        ).unsqueeze(-1)
        return x * w


class Block(nn.Module):
    def __init__(self, cin, cout, stride, k=7, p=0.15):
        super().__init__()

        self.c1 = nn.Conv1d(cin, cout, k, stride, k // 2, bias=False)
        self.b1 = nn.BatchNorm1d(cout)

        self.c2 = nn.Conv1d(cout, cout, k, 1, k // 2, bias=False)
        self.b2 = nn.BatchNorm1d(cout)

        self.se = SE(cout)
        self.dp = nn.Dropout(p)

        self.sk = (
            nn.Sequential(
                nn.Conv1d(cin, cout, 1, stride, bias=False),
                nn.BatchNorm1d(cout)
            )
            if (cin != cout or stride != 1)
            else nn.Identity()
        )

    def forward(self, x):
        o = self.dp(F.relu(self.b1(self.c1(x))))
        o = self.se(self.b2(self.c2(o)))
        return F.relu(o + self.sk(x))


class ECGNetV2(nn.Module):
    def __init__(
        self,
        sub_parent,
        n_sup=5,
        n_sub=23,
        w=(32, 64, 128, 256)
    ):
        super().__init__()

        self.stem = nn.Sequential(
            nn.Conv1d(12, w[0], 15, 2, 7, bias=False),
            nn.BatchNorm1d(w[0]),
            nn.ReLU()
        )

        layers, c = [], w[0]

        for ch in w:
            layers += [Block(c, ch, 2), Block(ch, ch, 1)]
            c = ch

        self.body = nn.Sequential(*layers)

        self.fc = nn.Sequential(
            nn.Linear(2 * c, 256),
            nn.ReLU(),
            nn.Dropout(0.4)
        )

        self.sup_head = nn.Linear(256, n_sup)
        self.sub_head = nn.Linear(256, n_sub)

        self.gate = nn.Parameter(torch.tensor(0.5))

        self.register_buffer(
            "sub_parent",
            torch.tensor(sub_parent, dtype=torch.long),
            persistent=False
        )

    def forward(self, x):
        h = self.body(self.stem(x))
        h = self.fc(torch.cat([h.mean(-1), h.amax(-1)], 1))

        sup = self.sup_head(h)
        sub = self.sub_head(h) + self.gate * sup[:, self.sub_parent]

        return sup, sub
